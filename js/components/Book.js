import { BOOK_PAGES, prefersReducedMotion } from '../config.js';
import { audioProvider } from './AudioProvider.js';
import { createBookPage } from './BookPage.js';
import { createVinyl } from './Vinyl.js';

export function initBook({ lenis = null } = {}) {
  const section = document.getElementById('booklet');
  const pinStage = document.getElementById('booklet-pin-stage');
  const bookOuter = document.getElementById('book-outer');
  const book3d = document.getElementById('book-3d');
  const stackEl = document.getElementById('book-pages-stack');
  const fannedEl = document.getElementById('book-fanned-edges');

  const pageIndicator = document.getElementById('booklet-page-indicator');
  const nowPlayingChip = document.getElementById('booklet-now-playing');
  const trackLabel = document.getElementById('booklet-track-label');
  const captionEl = document.getElementById('booklet-caption');

  const prevEdgeBtn = document.getElementById('book-prev-btn');
  const nextEdgeBtn = document.getElementById('book-next-btn');
  const prevPillBtn = document.getElementById('book-btn-prev');
  const nextPillBtn = document.getElementById('book-btn-next');
  const vinylSlot = document.getElementById('booklet-vinyl-slot');

  // Mount Booklet Vinyl beside the book
  const bookletVinyl = createVinyl({ mini: false, darkSurface: true, showHint: false, showControls: true });
  vinylSlot.appendChild(bookletVinyl);

  // Sync now-playing chip playing indicator
  audioProvider.subscribe((state) => {
    nowPlayingChip.classList.toggle('is-playing', state.isPlaying);
  });

  // Build 5 pages
  const leaves = BOOK_PAGES.map((pageData, idx) => {
    const pageObj = createBookPage(pageData, idx, BOOK_PAGES.length);
    stackEl.appendChild(pageObj.el);
    return pageObj;
  });

  let activePageIndex = 0;
  let scrollTriggerInstance = null;
  let inBookletView = false;

  // Progress milestones for pages 0..4 (4 turns from 0.0 -> 0.84, gentle close 0.88 -> 1.0)
  const TURN_SPAN = 0.21;
  const PAGE_STOP_PROGRESS = [0.0, 0.23, 0.44, 0.65, 0.84];

  function updateActivePageUI(nextIdx, { playFlip = false } = {}) {
    const clamped = Math.max(0, Math.min(BOOK_PAGES.length - 1, nextIdx));
    const pageChanged = clamped !== activePageIndex;
    activePageIndex = clamped;

    const data = BOOK_PAGES[clamped];
    pageIndicator.textContent = `page ${clamped + 1} / ${BOOK_PAGES.length}`;
    captionEl.textContent = data.caption;
    trackLabel.textContent = data.label;

    prevPillBtn.disabled = clamped === 0;
    nextPillBtn.disabled = clamped === BOOK_PAGES.length - 1;

    leaves.forEach((leaf, idx) => {
      leaf.el.classList.toggle('is-active', idx === clamped);
    });

    // Reduce fanned edge thickness visually as pages turn
    if (fannedEl) {
      const remaining = BOOK_PAGES.length - 1 - clamped;
      Array.from(fannedEl.children).forEach((edge, i) => {
        edge.style.opacity = i < remaining ? '1' : '0';
      });
    }

    if (pageChanged) {
      if (playFlip) audioProvider.playPageFlip();
      if (data.trackId) {
        audioProvider.selectTrackById(data.trackId, { autoPlay: false });
      }
    }
  }

  function applyBookProgress(progress) {
    const isDesktop = window.innerWidth >= 900;
    const totalTurns = BOOK_PAGES.length - 1; // 4 page turns

    // Determine active page index from progress
    let computedActive = 0;
    for (let i = 0; i < totalTurns; i++) {
      const start = i * TURN_SPAN;
      if (progress >= start + TURN_SPAN * 0.5) {
        computedActive = i + 1;
      }
    }
    updateActivePageUI(computedActive, { playFlip: true });

    // Apply individual leaf turns (0..3)
    for (let i = 0; i < totalTurns; i++) {
      const start = i * TURN_SPAN;
      const localT = Math.min(1, Math.max(0, (progress - start) / TURN_SPAN));
      leaves[i].setTurnProgress(localT, { isDesktop });
      leaves[i].el.style.zIndex = localT >= 0.5 ? String(i + 2) : String(BOOK_PAGES.length - i + 4);
    }

    // Gentle book close & scale-down after the last page (progress 0.89 -> 1.0)
    if (progress > 0.89) {
      const closeT = Math.min(1, (progress - 0.89) / 0.11);
      // Cover (leaf 0) gently swings shut back to 0deg and sits on top
      leaves[0].el.style.zIndex = '20';
      leaves[0].setTurnProgress(1 - closeT, { isDesktop });
      bookOuter.classList.add('is-closing');
    } else {
      bookOuter.classList.remove('is-closing');
    }
  }

  function applyDiscretePage(index) {
    const isDesktop = window.innerWidth >= 900;
    updateActivePageUI(index, { playFlip: true });
    bookOuter.classList.remove('is-closing');

    leaves.forEach((leaf, i) => {
      if (i < index) {
        leaf.setTurnProgress(1, { isDesktop });
        leaf.el.style.zIndex = String(i + 2);
      } else {
        leaf.setTurnProgress(0, { isDesktop });
        leaf.el.style.zIndex = String(BOOK_PAGES.length - i + 4);
      }
    });
  }

  function goToPage(targetIdx) {
    const clamped = Math.max(0, Math.min(BOOK_PAGES.length - 1, targetIdx));
    if (scrollTriggerInstance) {
      const st = scrollTriggerInstance;
      const p = PAGE_STOP_PROGRESS[clamped];
      const targetY = st.start + (st.end - st.start) * p;
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.65 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    } else {
      applyDiscretePage(clamped);
    }
  }

  // Initialize GSAP ScrollTrigger pin+scrub when available and motion allowed
  const canUseGsapPin =
    typeof window.gsap !== 'undefined' &&
    typeof window.ScrollTrigger !== 'undefined' &&
    !prefersReducedMotion();

  if (canUseGsapPin) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
    scrollTriggerInstance = window.ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 3.6)}`,
      pin: pinStage,
      scrub: 0.45,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        applyBookProgress(self.progress);
      },
    });
  } else {
    applyDiscretePage(0);
  }

  // Initialize UI for page 0
  updateActivePageUI(0, { playFlip: false });

  // Button navigation
  prevEdgeBtn.addEventListener('click', () => goToPage(activePageIndex - 1));
  nextEdgeBtn.addEventListener('click', () => goToPage(activePageIndex + 1));
  prevPillBtn.addEventListener('click', () => goToPage(activePageIndex - 1));
  nextPillBtn.addEventListener('click', () => goToPage(activePageIndex + 1));

  // Touch swipe navigation on book
  let touchStartX = 0;
  let touchStartY = 0;
  book3d.addEventListener(
    'touchstart',
    (e) => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  book3d.addEventListener(
    'touchend',
    (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) goToPage(activePageIndex + 1);
        else goToPage(activePageIndex - 1);
      }
    },
    { passive: true }
  );

  // Track if booklet is visible for arrow-key navigation
  const observer = new IntersectionObserver(
    (entries) => {
      inBookletView = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.25 }
  );
  observer.observe(section);

  document.addEventListener('keydown', (e) => {
    if (!inBookletView) return;
    const overlayOpen = !document.getElementById('letter-overlay')?.classList.contains('js-hidden');
    if (overlayOpen) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToPage(activePageIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPage(activePageIndex - 1);
    }
  });

  window.addEventListener(
    'resize',
    () => {
      if (scrollTriggerInstance) {
        applyBookProgress(scrollTriggerInstance.progress);
      } else {
        applyDiscretePage(activePageIndex);
      }
    },
    { passive: true }
  );

  return { bookletVinyl };
}
