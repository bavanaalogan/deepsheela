/**
 * Creates a single 3D booklet leaf with front (current page) and back (just-turned verso).
 */
export function createBookPage(pageData, index, totalPages) {
  const leaf = document.createElement('div');
  leaf.className = 'book-leaf';
  leaf.dataset.pageIndex = String(index);
  leaf.style.zIndex = String(totalPages - index);

  const isCover = index === 0;
  const imgLoading = isCover ? 'eager' : 'lazy';

  leaf.innerHTML = `
    <div class="book-leaf-face book-leaf-front">
      <img
        class="book-leaf-img"
        src="${pageData.src}"
        alt="${pageData.alt}"
        width="1080"
        height="1920"
        loading="${imgLoading}"
        decoding="async"
      />
      ${pageData.trackId ? '<div class="book-lyric-glow" aria-hidden="true"></div>' : ''}
      <div class="book-leaf-shade" aria-hidden="true"></div>
    </div>
    <div class="book-leaf-face book-leaf-back" aria-hidden="true">
      <div class="book-leaf-back-frame">
        <img
          class="book-leaf-img"
          src="${pageData.src}"
          alt=""
          width="1080"
          height="1920"
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  `;

  const shadeEl = leaf.querySelector('.book-leaf-shade');

  return {
    el: leaf,
    setTurnProgress(turnProgress, { isDesktop = false } = {}) {
      // turnProgress in [0, 1] -> 0deg to -180deg
      const t = Math.min(1, Math.max(0, turnProgress));
      const angle = -180 * t;
      const curlSkew = Math.sin(t * Math.PI) * -2.2;
      const shadeOpacity = Math.sin(t * Math.PI) * 0.72;

      leaf.style.transform = `rotateY(${angle.toFixed(2)}deg) skewY(${curlSkew.toFixed(2)}deg)`;
      if (shadeEl) shadeEl.style.opacity = shadeOpacity.toFixed(3);

      // On narrow mobile screens, fade page once flipped past spine so it never clips awkwardly left
      if (!isDesktop) {
        leaf.style.opacity = t > 0.56 ? String(Math.max(0, 1 - (t - 0.56) * 4)) : '1';
      } else {
        leaf.style.opacity = '1';
      }
    },
  };
}
