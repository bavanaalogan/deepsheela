import { prefersReducedMotion } from '../config.js';
import { fireBirthdayConfetti, startAmbientHeroConfetti } from './Confetti.js';
import { createVinyl } from './Vinyl.js';

function splitStaggerCharacters(el, baseDelayMs = 0) {
  const text = el.dataset.staggerText || el.textContent || '';
  el.textContent = '';
  const frag = document.createDocumentFragment();
  [...text].forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'stagger-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.transitionDelay = `${baseDelayMs + idx * 45}ms`;
    frag.appendChild(span);
  });
  el.appendChild(frag);
}

export function initHero({ autoplayConfetti = true } = {}) {
  const heroSection = document.getElementById('hero');
  const confettiCanvas = document.getElementById('hero-confetti-canvas');
  const dateSticker = document.getElementById('hero-date-sticker');
  const vinylSlot = document.getElementById('hero-vinyl-slot');
  const scrollHint = document.getElementById('hero-scroll-hint');

  // Mount Hero Vinyl (bottom-right, default track Punchiri)
  const heroVinyl = createVinyl({ mini: false, showHint: true, showControls: true });
  vinylSlot.appendChild(heroVinyl);

  // Letter-by-letter stagger entrance
  const staggerTargets = heroSection.querySelectorAll('[data-stagger-text]');
  let delayCursor = 80;
  staggerTargets.forEach((target) => {
    const len = (target.dataset.staggerText || target.textContent).length;
    splitStaggerCharacters(target, delayCursor);
    delayCursor += len * 45 + 120;
  });

  requestAnimationFrame(() => {
    heroSection.querySelectorAll('.stagger-char').forEach((ch) => ch.classList.add('is-in'));
  });

  // Ambient falling confetti
  startAmbientHeroConfetti(confettiCanvas);

  // Initial celebratory burst
  if (autoplayConfetti) {
    window.setTimeout(() => {
      fireBirthdayConfetti({ x: 0.5, y: 0.45, particleCount: 72, spread: 88 });
    }, 220);
  }

  // Re-fire confetti on tap/click anywhere in hero (excluding vinyl/link controls)
  heroSection.addEventListener('click', (e) => {
    if (e.target.closest('#hero-vinyl-slot') || e.target.closest('#hero-scroll-hint')) return;
    const x = Math.min(0.95, Math.max(0.05, e.clientX / window.innerWidth || 0.5));
    const y = Math.min(0.95, Math.max(0.05, e.clientY / window.innerHeight || 0.5));
    fireBirthdayConfetti({ x, y, particleCount: 44, spread: 68 });
  });

  dateSticker.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = dateSticker.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    fireBirthdayConfetti({ x, y, particleCount: 60, spread: 80, scalar: 1.1 });
  });

  scrollHint.addEventListener('click', (e) => {
    e.preventDefault();
    const booklet = document.getElementById('booklet');
    if (booklet) {
      booklet.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  });

  // Gentle parallax on speckles layer during pointer move
  const speckles =
    document.querySelector('.blush-opening-wrap .parallax-layer') ||
    heroSection.querySelector('.parallax-layer');
  if (speckles && !prefersReducedMotion()) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ny = (e.clientY / window.innerHeight - 0.5) * 14;
        speckles.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
      },
      { passive: true }
    );
  }

  return { heroVinyl };
}
