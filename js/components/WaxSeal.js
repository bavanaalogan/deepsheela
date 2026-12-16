/**
 * Creates an SVG gold/maroon wax seal with a "D" monogram that splits & drops crumbs when cracked.
 */
export function createWaxSeal() {
  const wrap = document.createElement('div');
  wrap.className = 'wax-seal-wrap';
  wrap.setAttribute('aria-hidden', 'true');

  wrap.innerHTML = `
    <svg viewBox="0 0 64 64" width="58" height="58">
      <defs>
        <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#e3c47e"/>
          <stop offset="55%" stop-color="#C9A45C"/>
          <stop offset="100%" stop-color="#8b6b2c"/>
        </radialGradient>
      </defs>
      <g class="wax-half wax-half-left">
        <path d="M32 6 C18 6, 7 17, 7 32 C7 47, 18 58, 32 58 L30 39 L33 24 Z" fill="url(#waxGrad)" stroke="#5c4214" stroke-width="1.2"/>
        <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(74,14,25,0.28)" stroke-width="1.2" clip-path="inset(0 50% 0 0)"/>
      </g>
      <g class="wax-half wax-half-right">
        <path d="M32 6 C46 6, 57 17, 57 32 C57 47, 46 58, 32 58 L30 39 L33 24 Z" fill="url(#waxGrad)" stroke="#5c4214" stroke-width="1.2"/>
        <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(74,14,25,0.28)" stroke-width="1.2" clip-path="inset(0 0 0 50%)"/>
      </g>
      <text
        class="wax-half wax-half-left"
        x="32"
        y="40"
        text-anchor="middle"
        fill="#4A0E19"
        font-family="Pinyon Script, cursive"
        font-size="28"
      >D</text>
    </svg>
    <span class="wax-crumb" style="left:28px;top:24px;--cx:-22px;--cy:-16px;"></span>
    <span class="wax-crumb" style="left:32px;top:30px;--cx:24px;--cy:-12px;"></span>
    <span class="wax-crumb" style="left:26px;top:34px;--cx:-18px;--cy:26px;"></span>
    <span class="wax-crumb" style="left:34px;top:32px;--cx:20px;--cy:24px;"></span>
  `;

  return {
    el: wrap,
    crack() {
      wrap.classList.add('is-cracked');
    },
    reset() {
      wrap.classList.remove('is-cracked');
    },
  };
}
