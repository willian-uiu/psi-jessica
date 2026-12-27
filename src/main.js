import './styles/main.css';
import { EFFECTS_CONFIG } from './config/site.js';
import { initAnimations } from './effects/animations.js';
import { initInteractions } from './ui/interactions.js';

const animations = initAnimations();
initInteractions({ onLayoutChange: animations.refresh });

// Carregamento assíncrono do Three.js apenas em desktop e quando movimento não está reduzido
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let disposeThree = null;

async function mountThreeIfEligible() {
  if (disposeThree) return;
  if (reducedMotionQuery.matches) return;
  if (window.innerWidth < EFFECTS_CONFIG.three.minViewportWidth) return;

  const container = document.getElementById('hero-canvas-container');
  const heroSection = document.getElementById('inicio');
  if (!container || !heroSection) return;

  const { initHeroThree } = await import('./effects/three-hero.js');
  // Revalida condições após o download assíncrono do chunk
  if (reducedMotionQuery.matches || window.innerWidth < EFFECTS_CONFIG.three.minViewportWidth) {
    return;
  }
  disposeThree = initHeroThree(container, heroSection);
}

const scheduleThree = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      mountThreeIfEligible();
    }, { timeout: 1200 });
  } else {
    window.setTimeout(() => {
      mountThreeIfEligible();
    }, 300);
  }
};

scheduleThree();

reducedMotionQuery.addEventListener('change', (event) => {
  if (event.matches && disposeThree) {
    disposeThree();
    disposeThree = null;
  } else if (!event.matches) {
    mountThreeIfEligible();
  }
});
