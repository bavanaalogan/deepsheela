import { fireBirthdayConfetti } from './Confetti.js';

function spawnHeartBurst(container, clientX, clientY) {
  const rect = container.getBoundingClientRect();
  const relX = clientX ? clientX - rect.left : rect.width / 2;
  const relY = clientY ? clientY - rect.top : rect.height / 2;

  for (let i = 0; i < 6; i++) {
    const heart = document.createElement('span');
    heart.className = 'tap-heart-burst';
    heart.textContent = i % 2 === 0 ? '♥' : '♡';
    heart.style.left = `${relX + (Math.random() - 0.5) * 44}px`;
    heart.style.top = `${relY + (Math.random() - 0.5) * 32}px`;
    heart.style.animationDelay = `${i * 45}ms`;
    container.appendChild(heart);
    window.setTimeout(() => heart.remove(), 950);
  }
}

function attachInteractiveGestures(cardEl, wrapEl) {
  let lastTapTime = 0;
  let longPressTimer = null;

  const triggerLove = (e) => {
    const cx = e?.clientX || e?.changedTouches?.[0]?.clientX;
    const cy = e?.clientY || e?.changedTouches?.[0]?.clientY;
    spawnHeartBurst(cardEl, cx, cy);
    if (cx && cy) {
      fireBirthdayConfetti({
        x: cx / window.innerWidth,
        y: cy / window.innerHeight,
        particleCount: 16,
        spread: 45,
        scalar: 0.8,
      });
    }
  };

  cardEl.addEventListener('dblclick', (e) => {
    triggerLove(e);
  });

  cardEl.addEventListener(
    'pointerdown',
    (e) => {
      cardEl.classList.add('is-lifted');
      longPressTimer = window.setTimeout(() => {
        triggerLove(e);
      }, 520);
    },
    { passive: true }
  );

  const releaseLift = () => {
    cardEl.classList.remove('is-lifted');
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  cardEl.addEventListener('pointerup', (e) => {
    releaseLift();
    const now = Date.now();
    if (now - lastTapTime < 300) {
      triggerLove(e);
      lastTapTime = 0;
    } else {
      lastTapTime = now;
    }
  });

  cardEl.addEventListener('pointerleave', releaseLift);
  cardEl.addEventListener('pointercancel', releaseLift);

  // Keyboard support for accessible tap/love interaction
  wrapEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (document.activeElement === cardEl) {
        e.preventDefault();
        triggerLove();
      }
    }
  });
}

export function createCollageItem(item, index) {
  const wrap = document.createElement('article');
  wrap.className = 'collage-item-wrap';
  wrap.dataset.index = String(index);
  wrap.dataset.animType = item.type;

  // Special #4: 9.png Polaroid on muted sage/grey-green mini-scene
  if (item.type === 'polaroid-develop') {
    wrap.classList.add('polaroid-sage-scene');
    wrap.innerHTML = `
      <div class="polaroid-scene-card" tabindex="0" role="group" aria-label="${item.alt}">
        <span class="polaroid-wobble-tape" aria-hidden="true"></span>
        <svg class="polaroid-sparkle-badge" viewBox="0 0 60 60" width="54" height="54" aria-hidden="true">
          <g fill="#F4EDE1" stroke="#C9A45C" stroke-width="1">
            <path d="M22 6l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5z"/>
            <path d="M44 28l1.8 5.5 5.5 1.8-5.5 1.8-1.8 5.5-1.8-5.5-5.5-1.8 5.5-1.8z" opacity="0.85"/>
          </g>
        </svg>
        <img
          class="polaroid-develop-img"
          src="${item.src}"
          alt="${item.alt}"
          width="1080"
          height="1920"
          loading="lazy"
          decoding="async"
        />
      </div>
      <p class="collage-caption font-caveat">${item.caption}</p>
    `;

    const card = wrap.querySelector('.polaroid-scene-card');
    attachInteractiveGestures(card, wrap);
    return wrap;
  }

  // Standard collage cards (#1, #2, #3)
  let decoMarkup = '';
  if (item.type === 'left-slide') {
    decoMarkup = `
      <span class="washi-corner washi-corner-tl" aria-hidden="true"></span>
      <span class="washi-corner washi-corner-br" aria-hidden="true"></span>
      <!-- Star sticker -->
      <svg class="collage-sticker sticker-star" style="--pop-delay:0.15s;--sticker-rot:12deg;" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 4l5.2 12.6L42 18.2l-9.8 8.9 2.7 13.1L24 33.4 13.1 40.2l2.7-13.1L6 18.2l12.8-1.6z" fill="#C9A45C" stroke="#4A0E19" stroke-width="1.5"/>
      </svg>
      <!-- Pressed flower sticker -->
      <svg class="collage-sticker sticker-flower" style="--pop-delay:0.28s;--sticker-rot:-10deg;" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="14" r="8" fill="#F6D6DC" stroke="#8B1E2D" stroke-width="1.2"/>
        <circle cx="40" cy="24" r="8" fill="#F4EDE1" stroke="#8B1E2D" stroke-width="1.2"/>
        <circle cx="35" cy="38" r="8" fill="#F6D6DC" stroke="#8B1E2D" stroke-width="1.2"/>
        <circle cx="21" cy="38" r="8" fill="#F4EDE1" stroke="#8B1E2D" stroke-width="1.2"/>
        <circle cx="16" cy="24" r="8" fill="#F6D6DC" stroke="#8B1E2D" stroke-width="1.2"/>
        <circle cx="28" cy="27" r="6" fill="#C9A45C"/>
      </svg>
      <!-- Heart sticker -->
      <svg class="collage-sticker sticker-heart" style="--pop-delay:0.4s;--sticker-rot:14deg;" viewBox="0 0 36 36" aria-hidden="true">
        <path d="M18 31s-12-7.6-12-16a7 7 0 0112-4.8A7 7 0 0130 15c0 8.4-12 16-12 16z" fill="#E8A5B3" stroke="#4A0E19" stroke-width="1.4"/>
      </svg>
    `;
  } else if (item.type === 'right-slide') {
    decoMarkup = `
      <svg class="doodle-heart-svg" viewBox="0 0 64 58" aria-hidden="true">
        <path class="doodle-heart-path" d="M32 50 C14 38, 6 26, 8 16 C10 8, 22 6, 32 18 C42 6, 54 8, 56 16 C58 26, 50 38, 32 50 Z" />
      </svg>
    `;
  } else if (item.type === 'pendulum-drop') {
    decoMarkup = `
      <svg class="paper-clip-svg" viewBox="0 0 46 66" aria-hidden="true">
        <path d="M16 54 V18 A8 8 0 0 1 32 18 V46 A5 5 0 0 1 22 46 V20" fill="none" stroke="#C9A45C" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M16 54 V18 A8 8 0 0 1 32 18 V46 A5 5 0 0 1 22 46 V20" fill="none" stroke="#F4EDE1" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
      </svg>
    `;
  }

  wrap.innerHTML = `
    <div class="collage-card" style="--base-rot:${item.baseRot}deg;" tabindex="0" role="group" aria-label="${item.alt}">
      ${decoMarkup}
      <img
        class="collage-card-img"
        src="${item.src}"
        alt="${item.alt}"
        width="1080"
        height="1920"
        loading="lazy"
        decoding="async"
      />
    </div>
    <p class="collage-caption font-caveat">${item.caption}</p>
  `;

  const card = wrap.querySelector('.collage-card');
  attachInteractiveGestures(card, wrap);
  return wrap;
}
