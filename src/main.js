import './styles/main.css';
import { EFFECTS_CONFIG } from './config/site.js';
import { initAnimations } from './effects/animations.js';
import { initInteractions } from './ui/interactions.js';

const animations = initAnimations();
initInteractions({ onLayoutChange: animations.refresh });

// Carregamento assíncrono do Three.js ambiental apenas em desktop sem redução de movimento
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
  if (reducedMotionQuery.matches || window.innerWidth < EFFECTS_CONFIG.three.minViewportWidth) {
    return;
  }

  disposeThree = initHeroThree(container, heroSection);
}

const scheduleThree = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      mountThreeIfEligible();
    }, { timeout: 1000 });
  } else {
    window.setTimeout(() => {
      mountThreeIfEligible();
    }, 250);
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
