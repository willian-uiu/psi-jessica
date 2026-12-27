import './styles/main.css';
import { EFFECTS_CONFIG } from './config/site.js';
import { initAnimations } from './effects/animations.js';
import { initInteractions } from './ui/interactions.js';

const animations = initAnimations();
initInteractions({ onLayoutChange: animations.refresh });

// Carregamento assíncrono da escultura 3D em Three.js apenas em desktop sem redução de movimento
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let disposeThree = null;

async function mountThreeIfEligible() {
  if (disposeThree) return;
  if (reducedMotionQuery.matches) return;
  if (window.innerWidth < EFFECTS_CONFIG.three.minViewportWidth) return;

  const stage = document.getElementById('hero-sculpture-stage');
  const canvasHost = document.getElementById('hero-canvas-container');
  const heroSection = document.getElementById('inicio');
  if (!stage || !canvasHost || !heroSection) return;

  const { initHeroThree } = await import('./effects/three-hero.js');
  if (reducedMotionQuery.matches || window.innerWidth < EFFECTS_CONFIG.three.minViewportWidth) {
    return;
  }

  const rawDispose = initHeroThree(canvasHost, heroSection);
  if (canvasHost.querySelector('canvas')) {
    stage.classList.add('three-ready');
  }

  disposeThree = () => {
    rawDispose();
    stage.classList.remove('three-ready');
  };
}

const scheduleThree = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      mountThreeIfEligible();
    }, { timeout: 900 });
  } else {
    window.setTimeout(() => {
      mountThreeIfEligible();
    }, 200);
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
