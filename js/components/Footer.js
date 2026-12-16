import { fireBirthdayConfetti } from './Confetti.js';

export function initFooter() {
  const heartBtn = document.getElementById('footer-heart-btn');
  if (!heartBtn) return;

  heartBtn.addEventListener('click', () => {
    const rect = heartBtn.getBoundingClientRect();
    fireBirthdayConfetti({
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: Math.max(0.1, rect.top / window.innerHeight),
      particleCount: 42,
      spread: 65,
      scalar: 0.9,
    });
  });
}
