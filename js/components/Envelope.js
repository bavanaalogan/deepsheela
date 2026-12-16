import { audioProvider } from './AudioProvider.js';
import { createLetterController } from './Letter.js';
import { createWaxSeal } from './WaxSeal.js';

export function initEnvelope({ lenis = null } = {}) {
  const stageEl = document.getElementById('envelope-stage');

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'envelope-btn';
  btn.setAttribute('aria-label', 'Open sealed birthday letter');

  btn.innerHTML = `
    <div class="envelope-body">
      <!-- Back/Base maroon envelope SVG with gold foil trim -->
      <svg viewBox="0 0 340 230" width="100%" height="100%" style="position:relative;z-index:1;display:block;" aria-hidden="true">
        <defs>
          <linearGradient id="envMaroon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7B192A"/>
            <stop offset="100%" stop-color="#4A0E19"/>
          </linearGradient>
        </defs>
        <!-- Envelope pocket -->
        <rect x="4" y="6" width="332" height="218" rx="12" fill="url(#envMaroon)" stroke="#C9A45C" stroke-width="2"/>
        <!-- Cream inner lining hint along top edge -->
        <path d="M12 14 L328 14 L328 42 L170 128 L12 42 Z" fill="#F4EDE1" opacity="0.92"/>
        <!-- Pocket folds -->
        <path d="M4 218 L140 122 L200 122 L336 218 Z" fill="#5D111E" stroke="rgba(201,164,92,0.45)" stroke-width="1.2"/>
        <path d="M4 12 L145 124 L4 218 Z" fill="#6E1423" stroke="rgba(201,164,92,0.35)" stroke-width="1"/>
        <path d="M336 12 L195 124 L336 218 Z" fill="#6E1423" stroke="rgba(201,164,92,0.35)" stroke-width="1"/>
      </svg>

      <!-- Sliding letter preview inside pocket -->
      <div class="envelope-letter-peek" aria-hidden="true">
        <span class="font-script" style="font-size:1.45rem;color:#6E1423;">Keep Smiling… ♡</span>
      </div>

      <!-- 3D Top Flap -->
      <div class="envelope-flap-wrap" aria-hidden="true">
        <svg viewBox="0 0 340 135" width="100%" height="100%" style="display:block;">
          <path d="M6 6 L334 6 L170 124 Z" fill="#8B1E2D" stroke="#C9A45C" stroke-width="2" stroke-linejoin="round"/>
          <path d="M22 14 L318 14 L170 112 Z" fill="none" stroke="rgba(244,237,225,0.28)" stroke-width="1"/>
        </svg>
      </div>
    </div>
  `;

  const waxSeal = createWaxSeal();
  btn.querySelector('.envelope-body').appendChild(waxSeal.el);
  stageEl.appendChild(btn);

  let isAnimating = false;

  const resetEnvelope = () => {
    isAnimating = false;
    btn.classList.remove('is-opening', 'is-open');
    waxSeal.reset();
    btn.focus({ preventScroll: true });
  };

  const letterCtrl = createLetterController({
    lenis,
    onResetEnvelope: resetEnvelope,
  });

  const openSequence = () => {
    if (isAnimating) return;
    isAnimating = true;
    audioProvider.playPageFlip();

    btn.classList.add('is-opening');
    // Step 1: Crack wax seal
    waxSeal.crack();

    // Step 2: Open 3D flap & peek letter
    window.setTimeout(() => {
      btn.classList.add('is-open');
    }, 320);

    // Step 3: Slide up & reveal full readable letter overlay
    window.setTimeout(() => {
      letterCtrl.open();
    }, 1080);
  };

  btn.addEventListener('click', openSequence);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openSequence();
    }
  });
}
