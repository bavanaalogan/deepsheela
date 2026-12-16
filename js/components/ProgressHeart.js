/**
 * Slim hand-drawn progress indicator (a tiny heart traveling along a dotted line on the right edge).
 */
export function initProgressHeart() {
  const rail = document.getElementById('progress-heart-rail');
  if (!rail) return;

  rail.innerHTML = `
    <svg class="progress-heart-svg" viewBox="0 0 24 180" aria-hidden="true">
      <path
        d="M12 6 C11 45, 13 95, 12 174"
        fill="none"
        stroke="rgba(232, 165, 179, 0.7)"
        stroke-width="2"
        stroke-dasharray="3 6"
        stroke-linecap="round"
      />
      <g class="progress-heart-marker" transform="translate(12, 8)">
        <path
          d="M0 6.5 L-1.1 5.5 C-5 2 -7.5 -0.3 -7.5 -3.1 A4 4 0 0 1 0 -5.2 A4 4 0 0 1 7.5 -3.1 C7.5 -0.3 5 2 1.1 5.5 Z"
          fill="#8B1E2D"
          stroke="#F4EDE1"
          stroke-width="1.3"
        />
      </g>
    </svg>
  `;

  const marker = rail.querySelector('.progress-heart-marker');

  const update = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    const y = 8 + progress * 164;
    marker.setAttribute('transform', `translate(12, ${y.toFixed(1)})`);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}
