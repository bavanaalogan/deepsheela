import { audioProvider } from './AudioProvider.js';

let vinylUid = 0;

/**
 * Reusable <Vinyl /> component rendered in crisp SVG, synced to the shared AudioManager.
 */
export function createVinyl({
  mini = false,
  darkSurface = false,
  showHint = false,
  showControls = !mini,
  label = 'D',
} = {}) {
  const uid = ++vinylUid;
  const ringRadius = 56;
  const circumference = 2 * Math.PI * ringRadius;

  const root = document.createElement('div');
  root.className = `vinyl-widget${mini ? ' is-mini' : ''}${darkSurface ? ' is-dark-surface' : ''}`;

  root.innerHTML = `
    ${showHint ? `<span class="vinyl-hint">tap me ♪</span>` : ''}
    <div class="vinyl-stage">
      <button
        type="button"
        class="vinyl-play-btn"
        aria-label="Play or pause music"
        aria-pressed="false"
      >
        <svg class="vinyl-progress-ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="vinyl-ring-track" cx="60" cy="60" r="${ringRadius}" />
          <circle
            class="vinyl-ring-fill"
            cx="60"
            cy="60"
            r="${ringRadius}"
            stroke-dasharray="${circumference.toFixed(2)}"
            stroke-dashoffset="${circumference.toFixed(2)}"
          />
        </svg>

        <svg class="vinyl-disc-svg" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <radialGradient id="vinylSheen-${uid}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#3c3538" />
              <stop offset="45%" stop-color="#191517" />
              <stop offset="100%" stop-color="#0b090a" />
            </radialGradient>
          </defs>

          <g class="vinyl-disc-spin">
            <!-- Outer vinyl disc -->
            <circle cx="60" cy="60" r="52" fill="url(#vinylSheen-${uid})" stroke="#2f272a" stroke-width="1" />
            <!-- Grooves -->
            <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="0.7" />
            <circle cx="60" cy="60" r="40" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="0.7" />
            <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="0.7" />
            <circle cx="60" cy="60" r="28" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="0.7" />
            <!-- Subtle reflection arc -->
            <path d="M 24 34 A 42 42 0 0 1 86 24" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="4" stroke-linecap="round" />
            <!-- Maroon center label -->
            <circle cx="60" cy="60" r="20" fill="#6E1423" stroke="#C9A45C" stroke-width="1.2" />
            <text
              x="60"
              y="66"
              text-anchor="middle"
              fill="#F4EDE1"
              font-family="Pinyon Script, cursive"
              font-size="22"
              class="vinyl-center-char"
            >${label}</text>
            <!-- Spindle hole -->
            <circle cx="60" cy="60" r="3.4" fill="#F4EDE1" stroke="#2B1B1B" stroke-width="0.8" />
          </g>
        </svg>

        <!-- Swinging tonearm -->
        <svg class="vinyl-tonearm" viewBox="0 0 40 64" aria-hidden="true">
          <circle cx="28" cy="10" r="6" fill="#C9A45C" stroke="#4A0E19" stroke-width="1.2" />
          <path d="M28 10 L21 44 L14 53" fill="none" stroke="#EDE3D2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
          <rect x="10" y="50" width="7" height="9" rx="1.5" transform="rotate(24 13 54)" fill="#6E1423" stroke="#C9A45C" stroke-width="0.8" />
        </svg>

        <!-- Pink ribbon bow on corner (Reference A) -->
        <svg class="vinyl-ribbon-bow" viewBox="0 0 44 34" aria-hidden="true">
          <path d="M22 15 C14 5, 4 7, 7 16 C9 22, 17 20, 22 16 Z" fill="#E8A5B3" stroke="#8B1E2D" stroke-width="1" />
          <path d="M22 15 C30 5, 40 7, 37 16 C35 22, 27 20, 22 16 Z" fill="#F6D6DC" stroke="#8B1E2D" stroke-width="1" />
          <path d="M19 18 L12 31 M25 18 L31 31" stroke="#E8A5B3" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="22" cy="16" r="3.5" fill="#E8A5B3" stroke="#8B1E2D" stroke-width="1" />
        </svg>
      </button>
    </div>

    ${
      showControls
        ? `<div class="vinyl-controls-row">
            <button type="button" class="vinyl-chevron-btn vinyl-prev-btn" aria-label="Previous song">‹</button>
            <span class="vinyl-track-pill" title="Now playing">Punchiri</span>
            <button type="button" class="vinyl-chevron-btn vinyl-next-btn" aria-label="Next song">›</button>
          </div>`
        : ''
    }
  `;

  const playBtn = root.querySelector('.vinyl-play-btn');
  const ringFill = root.querySelector('.vinyl-ring-fill');
  const trackPill = root.querySelector('.vinyl-track-pill');
  const centerChar = root.querySelector('.vinyl-center-char');
  const prevBtn = root.querySelector('.vinyl-prev-btn');
  const nextBtn = root.querySelector('.vinyl-next-btn');

  // Long-press on vinyl = next track
  let longPressTimer = null;
  let longPressed = false;

  playBtn.addEventListener('pointerdown', () => {
    longPressed = false;
    longPressTimer = window.setTimeout(() => {
      longPressed = true;
      root.classList.add('has-interacted');
      audioProvider.nextTrack();
    }, 550);
  });

  const cancelLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  playBtn.addEventListener('pointerup', cancelLongPress);
  playBtn.addEventListener('pointerleave', cancelLongPress);
  playBtn.addEventListener('pointercancel', cancelLongPress);

  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (longPressed) {
      longPressed = false;
      return;
    }
    root.classList.add('has-interacted');
    audioProvider.togglePlay();
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      root.classList.add('has-interacted');
      audioProvider.prevTrack();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      root.classList.add('has-interacted');
      audioProvider.nextTrack();
    });
  }

  const unsubscribe = audioProvider.subscribe((state) => {
    root.classList.toggle('is-playing', state.isPlaying);
    playBtn.setAttribute('aria-pressed', String(state.isPlaying));
    playBtn.setAttribute(
      'aria-label',
      `${state.isPlaying ? 'Pause' : 'Play'} ${state.track.title} by ${state.track.artist}`
    );

    if (ringFill) {
      const offset = circumference * (1 - state.progress);
      ringFill.style.strokeDashoffset = offset.toFixed(2);
    }

    if (trackPill) {
      trackPill.textContent = state.track.title;
      trackPill.title = `${state.track.title} – ${state.track.artist}`;
    }

    if (centerChar && state.track) {
      centerChar.textContent = label === 'D' ? 'D' : state.track.title.charAt(0);
    }
  });

  root.destroy = unsubscribe;
  return root;
}
