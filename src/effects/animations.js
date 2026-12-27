import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EFFECTS_CONFIG } from '../config/site.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Coreografia editorial GSAP + ScrollTrigger (sem scroll hijacking)
 * com suporte nativo a prefers-reduced-motion (WCAG 2.2 AA).
 */
export function initAnimations() {
  const cfg = EFFECTS_CONFIG.gsap;

  // 1. Scrollspy da navegação (ativo mesmo em movimento reduzido)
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

  // 2. Barra fina de progresso de leitura no header
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // 3. Animações editoriais condicionadas a prefers-reduced-motion: no-preference
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Entrada coreografada do Split Hero (linhas mascaradas + elementos de apoio)
    const heroLines = document.querySelectorAll('[data-hero-line]');
    const heroItems = document.querySelectorAll('[data-hero-reveal]');

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (heroLines.length) {
      heroTl.from(heroLines, {
        yPercent: 105,
        duration: 0.95,
        stagger: 0.1,
        clearProps: 'transform',
      });
    }

    if (heroItems.length) {
      heroTl.from(
        heroItems,
        {
          y: 18,
          opacity: 0,
          duration: 0.75,
          stagger: cfg.heroStagger,
          clearProps: 'transform,opacity',
        },
        heroLines.length ? '-=0.55' : 0
      );
    }

    // Revelação orgânica de imagens (clip-path suave + leve zoom-out)
    document.querySelectorAll('[data-image-reveal]').forEach((figure) => {
      const img = figure.querySelector('[data-image-zoom]');
      const isInHero = Boolean(figure.closest('#inicio'));

      const imgTl = gsap.timeline(
        isInHero
          ? { delay: 0.18 }
          : {
              scrollTrigger: {
                trigger: figure,
                start: 'top 82%',
                once: true,
              },
            }
      );

      imgTl.fromTo(
        figure,
        { clipPath: 'inset(6% 0% 0% 0%)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power2.out',
          clearProps: 'clipPath,opacity',
        }
      );

      if (img) {
        imgTl.fromTo(
          img,
          { scale: cfg.imageZoomFrom },
          {
            scale: 1,
            duration: 1.2,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '<'
        );
      }
    });

    // Revelação de blocos editoriais
    document.querySelectorAll('[data-reveal-section]').forEach((el) => {
      gsap.from(el, {
        y: cfg.revealY,
        opacity: 0,
        duration: cfg.revealDuration,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      });
    });

    // Stagger refinado em listas e grades de cartões
    document.querySelectorAll('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;

      gsap.from(items, {
        y: 22,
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
