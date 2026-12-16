import { prefersReducedMotion } from './config.js';
import { initBook } from './components/Book.js';
import { initCollage } from './components/Collage.js';
import { initCountdownGate } from './components/CountdownGate.js';
import { initEnvelope } from './components/Envelope.js';
import { initFooter } from './components/Footer.js';
import { initHero } from './components/Hero.js';
import { initProgressHeart } from './components/ProgressHeart.js';
import { createVinyl } from './components/Vinyl.js';

function initFloatingMiniVinyl(slotIds) {
  const floatingSlot = document.getElementById('floating-vinyl-slot');
  if (!floatingSlot) return;

  const miniVinyl = createVinyl({ mini: true, showHint: false, showControls: false });
  floatingSlot.appendChild(miniVinyl);

  const visibleSlots = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSlots.add(entry.target);
        } else {
          visibleSlots.delete(entry.target);
        }
      });
      floatingSlot.classList.toggle('is-visible', visibleSlots.size === 0);
    },
    { threshold: 0.15 }
  );

  slotIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

function initLenisScroll() {
  if (typeof window.Lenis === 'undefined' || prefersReducedMotion()) {
    return null;
  }

  // Keep native touch scrolling on mobile (syncTouch: false) for smooth GSAP ScrollTrigger pinning
  const lenis = new window.Lenis({
    duration: 1.05,
    smoothWheel: true,
    syncTouch: false,
  });

  if (typeof window.ScrollTrigger !== 'undefined') {
    lenis.on('scroll', window.ScrollTrigger.update);
  }

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  return lenis;
}

function boot() {
  const lenis = initLenisScroll();

  initCountdownGate({ lenis });
  initHero({ autoplayConfetti: true });
  initBook({ lenis });
  initCollage();
  initEnvelope({ lenis });
  initProgressHeart();
  initFooter();
  initFloatingMiniVinyl(['hero-vinyl-slot', 'booklet-vinyl-slot', 'collage-vinyl-slot']);

  if (typeof window.ScrollTrigger !== 'undefined') {
    window.ScrollTrigger.config({ ignoreMobileResize: true });
    window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, 180);
  }
}

boot();
