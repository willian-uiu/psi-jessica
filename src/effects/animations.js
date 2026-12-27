import { EFFECTS_CONFIG } from '../config/site.js';

/**
 * Coreografia editorial em CSS nativo + IntersectionObserver + scroll RAF (~1 KB gzip),
 * sem GSAP e respeitando integralmente prefers-reduced-motion (WCAG 2.2 AA).
 */
export function initAnimations() {
  // 1. Scrollspy via IntersectionObserver (zero leitura de layout no scroll)
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if (sections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  // 2. Barra fina de progresso de leitura via rAF passivo
  const progressBar = document.getElementById('reading-progress');
  let rafScheduled = false;

  const updateProgress = () => {
    rafScheduled = false;
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };

  const onScroll = () => {
    if (!rafScheduled) {
      rafScheduled = true;
      window.requestAnimationFrame(updateProgress);
    }
  };

  updateProgress();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // 3. Revelação editorial abaixo da dobra (respeitando prefers-reduced-motion)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');

    // Aplica delays escalonados para grupos de cards
    document.querySelectorAll('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      items.forEach((item, index) => {
        item.style.setProperty('--reveal-delay', `${index * EFFECTS_CONFIG.motion.staggerStepMs}ms`);
      });
    });

    const revealTargets = document.querySelectorAll(
      '[data-reveal-section], [data-stagger-item], [data-image-reveal]:not([data-hero-image])'
    );

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  return {
    refresh: updateProgress,
  };
}
