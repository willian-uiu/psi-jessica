import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EFFECTS_CONFIG } from '../config/site.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Configura coreografia GSAP + ScrollTrigger com suporte nativo a prefers-reduced-motion.
 */
export function initAnimations() {
  const cfg = EFFECTS_CONFIG.gsap;

  // Scrollspy da navegação (funciona mesmo com movimento reduzido)
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 42%',
      end: 'bottom 42%',
      onEnter: () => setActiveNav(section.id),
      onEnterBack: () => setActiveNav(section.id),
    });
  });

  // Animações condicionadas a prefers-reduced-motion: no-preference (WCAG 2.2 AA)
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Entrada coreografada do Hero
    const heroItems = document.querySelectorAll('[data-hero-reveal]');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: cfg.heroStagger,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }

    // 2. Parallax sutil no fundo do Hero
    const heroBg = document.querySelector('[data-hero-bg]');
    const heroSection = document.getElementById('inicio');
    if (heroBg && heroSection) {
      gsap.to(heroBg, {
        yPercent: cfg.heroParallaxPercent,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // 3. Revelação de blocos de seção
    document.querySelectorAll('[data-reveal-section]').forEach((el) => {
      gsap.from(el, {
        y: cfg.sectionRevealY,
        opacity: 0,
        duration: cfg.sectionDuration,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      });
    });

    // 4. Stagger em grupos de cards
    document.querySelectorAll('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;

      gsap.from(items, {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: cfg.cardStagger,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 82%',
          once: true,
        },
      });
    });
  });

  return {
    refresh: () => ScrollTrigger.refresh(),
  };
}
