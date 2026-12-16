import { TARGET_BIRTHDAY_ISO, prefersReducedMotion } from '../config.js';
import { audioProvider } from './AudioProvider.js';
import { fireBirthdayConfetti } from './Confetti.js';

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function parsePreviewFlags() {
  const params = new URLSearchParams(window.location.search);
  const skipCountdown = params.get('preview') === '1';
  const countdownParam = params.get('countdown');
  let overrideTargetMs = null;

  if (countdownParam) {
    const match = /^(\d+)s$/i.exec(countdownParam.trim());
    if (match) {
      const secs = Math.max(1, parseInt(match[1], 10));
      overrideTargetMs = Date.now() + secs * 1000;
    }
  }
  return { skipCountdown, overrideTargetMs };
}

function spawnFloatingHearts(layer) {
  if (!layer || prefersReducedMotion()) return;
  const count = 7;
  for (let i = 0; i < count; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(11 + (i % 3) * 4));
    svg.setAttribute('height', String(11 + (i % 3) * 4));
    svg.classList.add('gate-drift-heart');
    svg.style.left = `${8 + i * 12}%`;
    svg.style.setProperty('--dur', `${9 + (i % 4) * 2.5}s`);
    svg.style.setProperty('--delay', `${(i * 1.1).toFixed(1)}s`);
    svg.style.setProperty('--drift-x', `${(i % 2 === 0 ? 1 : -1) * (14 + i * 2)}px`);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
    );
    path.setAttribute('fill', i % 2 === 0 ? '#E8A5B3' : '#F4EDE1');
    svg.appendChild(path);
    layer.appendChild(svg);
  }
}

/**
 * Independent, non-blocking Countdown component (3.1).
 * Always keeps the full scrapbook visible & scrollable below it.
 */
export function initCountdownGate({ lenis = null } = {}) {
  const { skipCountdown, overrideTargetMs } = parsePreviewFlags();
  const sectionEl = document.getElementById('countdown-section');
  if (!sectionEl) return;

  if (skipCountdown) {
    sectionEl.classList.add('js-hidden');
    return;
  }

  const targetMs = overrideTargetMs ?? new Date(TARGET_BIRTHDAY_ISO).getTime();

  const timerWrap = document.getElementById('gate-timer-wrap');
  const ticketsGrid = document.getElementById('tickets-grid');
  const srAnnouncer = document.getElementById('gate-sr-announcer');
  const celebrationEl = document.getElementById('gate-celebration');
  const celebrationCountEl = document.getElementById('celebration-count');
  const openWrap = document.getElementById('gate-open-wrap');
  const exploreLink = document.getElementById('gate-explore-link');
  const giftBtn = document.getElementById('gate-locked-gift-btn');
  const giftToast = document.getElementById('gate-locked-toast');
  const flashEl = document.getElementById('gate-flash');

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const secondsCard = ticketsGrid.querySelector('.ticket-seconds');

  const heartsLayer = document.getElementById('gate-hearts-layer');
  spawnFloatingHearts(heartsLayer);

  if (exploreLink) {
    exploreLink.addEventListener('click', (e) => {
      e.preventDefault();
      audioProvider.unlockAudio();
      const hero = document.getElementById('hero');
      if (!hero) return;
      if (lenis) {
        lenis.scrollTo(hero, { duration: 0.75 });
      } else {
        hero.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });
  }

  const nowInitial = Date.now();

  // Post-target celebratory banner (non-blocking)
  if (nowInitial >= targetMs && !overrideTargetMs) {
    openWrap.classList.remove('js-hidden');
    return;
  }

  // Active countdown mode
  timerWrap.classList.remove('js-hidden');

  let prevValues = { d: null, h: null, m: null, s: null };
  let lastAnnouncedMinute = -1;
  let tickTimer = null;
  let wiggleTimer = null;
  let celebrationStarted = false;

  const noteMessages = [
    'your scrapbook is already open below, birthday girl 🤍',
    'counting down to 12:40 pm — scroll down anytime ✨',
    'the exact minute you were born is getting closer ♡',
  ];
  let noteIdx = 0;
  let toastTimeout = null;

  if (giftBtn) {
    giftBtn.addEventListener('click', () => {
      giftBtn.classList.remove('is-shake');
      void giftBtn.offsetWidth;
      giftBtn.classList.add('is-shake');

      giftToast.textContent = noteMessages[noteIdx % noteMessages.length];
      noteIdx++;
      giftToast.classList.add('is-visible');
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = window.setTimeout(() => {
        giftToast.classList.remove('is-visible');
      }, 2800);
    });

    wiggleTimer = window.setInterval(() => {
      giftBtn.classList.remove('is-wiggle');
      void giftBtn.offsetWidth;
      giftBtn.classList.add('is-wiggle');
    }, 6000);
  }

  function setDigit(el, nextText, key) {
    if (prevValues[key] === nextText) return;
    prevValues[key] = nextText;
    el.textContent = nextText;
    if (!prefersReducedMotion()) {
      el.classList.remove('is-flipping');
      void el.offsetWidth;
      el.classList.add('is-flipping');
    }
  }

  function triggerZeroCelebration() {
    if (celebrationStarted) return;
    celebrationStarted = true;

    if (tickTimer) clearTimeout(tickTimer);
    if (wiggleTimer) clearInterval(wiggleTimer);
    document.removeEventListener('visibilitychange', handleVisibility);

    setDigit(daysEl, '00', 'd');
    setDigit(hoursEl, '00', 'h');
    setDigit(minutesEl, '00', 'm');
    setDigit(secondsEl, '00', 's');

    flashEl.classList.add('is-flashing');
    audioProvider.playCelebrationChime();
    fireBirthdayConfetti({ x: 0.5, y: 0.35, particleCount: 110, spread: 100, scalar: 1.2 });

    window.setTimeout(() => {
      flashEl.classList.remove('is-flashing');
      timerWrap.classList.add('js-hidden');
      celebrationEl.classList.remove('js-hidden');

      const steps = ['3', '2', '1'];
      let stepIdx = 0;
      celebrationCountEl.textContent = steps[0];

      const seqInterval = window.setInterval(() => {
        stepIdx++;
        if (stepIdx < steps.length) {
          celebrationCountEl.textContent = steps[stepIdx];
        } else {
          clearInterval(seqInterval);
          celebrationEl.classList.add('show-its-time');
          fireBirthdayConfetti({ x: 0.35, y: 0.4, particleCount: 65, spread: 80 });
          fireBirthdayConfetti({ x: 0.65, y: 0.4, particleCount: 65, spread: 80 });
        }
      }, 420);
    }, 280);
  }

  function renderTick() {
    const remainingMs = Math.max(0, targetMs - Date.now());
    if (remainingMs <= 0) {
      triggerZeroCelebration();
      return;
    }

    const totalSeconds = Math.ceil(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setDigit(daysEl, pad2(days), 'd');
    setDigit(hoursEl, pad2(hours), 'h');
    setDigit(minutesEl, pad2(minutes), 'm');
    setDigit(secondsEl, pad2(seconds), 's');

    if (!prefersReducedMotion()) {
      secondsCard.classList.remove('is-beat');
      void secondsCard.offsetWidth;
      secondsCard.classList.add('is-beat');
    }

    ticketsGrid.classList.toggle('is-final-hour', totalSeconds <= 3600);
    ticketsGrid.classList.toggle('is-final-ten', totalSeconds <= 10);

    const totalMinutes = Math.floor(totalSeconds / 60);
    if (totalMinutes !== lastAnnouncedMinute) {
      lastAnnouncedMinute = totalMinutes;
      srAnnouncer.textContent = `${days} days, ${hours} hours, ${minutes} minutes remaining`;
    }

    const delayToNextSec = remainingMs % 1000 || 1000;
    tickTimer = window.setTimeout(renderTick, Math.min(1000, delayToNextSec + 12));
  }

  function handleVisibility() {
    if (!document.hidden && !celebrationStarted) {
      if (tickTimer) clearTimeout(tickTimer);
      renderTick();
    }
  }

  document.addEventListener('visibilitychange', handleVisibility);
  renderTick();
}
