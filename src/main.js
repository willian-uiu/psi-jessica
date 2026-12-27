import './styles/fonts.css';
import './styles/main.css';
import { EFFECTS_CONFIG } from './config/site.js';
import { initAnimations } from './effects/animations.js';
import { initInteractions } from './ui/interactions.js';

const animations = initAnimations();
initInteractions({ onLayoutChange: animations.refresh });

// Carregamento assíncrono do WebGL nativo leve apenas em desktop sem redução de movimento
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let disposeWebGL = null;

async function mountWebGLIfEligible() {
  if (disposeWebGL) return;
  if (reducedMotionQuery.matches) return;
  if (window.innerWidth < EFFECTS_CONFIG.webgl.minViewportWidth) return;

  const container = document.getElementById('hero-canvas-container');
  const heroSection = document.getElementById('inicio');
  if (!container || !heroSection) return;

  const { initHeroWebGL } = await import('./effects/hero-webgl.js');
  if (reducedMotionQuery.matches || window.innerWidth < EFFECTS_CONFIG.webgl.minViewportWidth) {
    return;
  }

  disposeWebGL = initHeroWebGL(container, heroSection);
}

const scheduleWebGL = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      mountWebGLIfEligible();
    }, { timeout: 1000 });
  } else {
    window.setTimeout(() => {
      mountWebGLIfEligible();
    }, 250);
  }
};

scheduleWebGL();

reducedMotionQuery.addEventListener('change', (event) => {
  if (event.matches && disposeWebGL) {
    disposeWebGL();
    disposeWebGL = null;
  } else if (!event.matches) {
    mountWebGLIfEligible();
  }
});
