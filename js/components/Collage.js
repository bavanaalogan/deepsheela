import { COLLAGE_ITEMS, prefersReducedMotion } from '../config.js';
import { createCollageItem } from './CollageItem.js';
import { createVinyl } from './Vinyl.js';

export function initCollage() {
  const tableEl = document.getElementById('collage-table');
  const vinylSlot = document.getElementById('collage-vinyl-slot');

  // Corner Vinyl synced with global AudioManager
  const collageVinyl = createVinyl({ mini: false, darkSurface: true, showHint: false, showControls: true });
  vinylSlot.appendChild(collageVinyl);

  const items = COLLAGE_ITEMS.map((itemData, idx) => {
    const el = createCollageItem(itemData, idx);
    tableEl.appendChild(el);
    return { el, data: itemData, idx };
  });

  const canUseGsap =
    typeof window.gsap !== 'undefined' &&
    typeof window.ScrollTrigger !== 'undefined' &&
    !prefersReducedMotion();

  if (canUseGsap) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    items.forEach(({ el, data, idx }) => {
      const card = el.querySelector('.collage-card, .polaroid-scene-card');
      if (!card) return;

      if (data.type === 'left-slide') {
        gsap.fromTo(
          card,
          { opacity: 0, x: -56, rotation: -3 },
          {
            opacity: 1,
            x: 0,
            rotation: data.baseRot,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              once: true,
              onEnter: () => el.classList.add('is-revealed'),
            },
          }
        );
      } else if (data.type === 'right-slide') {
        gsap.fromTo(
          card,
          { opacity: 0, x: 56, rotation: 3 },
          {
            opacity: 1,
            x: 0,
            rotation: data.baseRot,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              once: true,
              onEnter: () => el.classList.add('is-revealed'),
            },
          }
        );
      } else if (data.type === 'pendulum-drop') {
        gsap.fromTo(
          card,
          { opacity: 0, y: -64, rotation: 5, transformOrigin: 'top center' },
          {
            opacity: 1,
            y: 0,
            rotation: data.baseRot,
            duration: 1.15,
            ease: 'elastic.out(1, 0.55)',
            scrollTrigger: {
              trigger: el,
              start: 'top 78%',
              once: true,
              onEnter: () => el.classList.add('is-revealed'),
            },
          }
        );
      } else if (data.type === 'polaroid-develop') {
        gsap.fromTo(
          card,
          { opacity: 0, y: 32, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 75%',
              once: true,
              onEnter: () => el.classList.add('is-developed', 'is-revealed'),
            },
          }
        );
      }

      // Subtle multi-speed parallax per collage layer
      const yShift = idx % 2 === 0 ? -18 : 18;
      gsap.to(el, {
        y: yShift,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  } else {
    // IntersectionObserver fallback (or reduced motion)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed', 'is-developed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    items.forEach(({ el }) => io.observe(el));
  }

  return { collageVinyl };
}
