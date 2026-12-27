import { SITE_CONFIG } from '../config/site.js';

/**
 * Inicializa links configuráveis, header compacto, menu mobile acessível,
 * acordeão de FAQ e botão flutuante discreto de WhatsApp pós-Hero.
 */
export function initInteractions({ onLayoutChange } = {}) {
  // 1. Sincroniza links centralizados a partir de SITE_CONFIG
  document.querySelectorAll('[data-cta="whatsapp"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.whatsappUrl);
  });
  document.querySelectorAll('[data-link="instagram"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.instagramUrl);
  });
  document.querySelectorAll('[data-link="lattes"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.lattesUrl);
  });

  // 2. Ano dinâmico no rodapé
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Header fino que compacta suavemente ao rolar
  const header = document.getElementById('main-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // 4. Menu Mobile acessível (fecha em clique de link, Escape e resize para desktop)
  const menuBtn = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-menu-open');
  const iconClose = document.getElementById('icon-menu-close');

  const setMenuOpen = (isOpen, { restoreFocus = false } = {}) => {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = !isOpen;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    iconOpen?.classList.toggle('hidden', isOpen);
    iconClose?.classList.toggle('hidden', !isOpen);
    if (!isOpen && restoreFocus) {
      menuBtn.focus();
    }
  };

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const currentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileMenu.querySelectorAll('.mobile-nav-link, [data-cta="whatsapp"]').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false, { restoreFocus: true });
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 768 && !mobileMenu.hidden) {
          setMenuOpen(false);
        }
      },
      { passive: true }
    );
  }

  // 5. Acordeão acessível do FAQ
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const wasOpen = item.getAttribute('data-open') === 'true';

      faqItems.forEach((other) => {
        const otherBtn = other.querySelector('.faq-trigger');
        other.setAttribute('data-open', 'false');
        otherBtn?.setAttribute('aria-expanded', 'false');
      });

      if (!wasOpen) {
        item.setAttribute('data-open', 'true');
        trigger.setAttribute('aria-expanded', 'true');
      }

      if (typeof onLayoutChange === 'function') {
        window.setTimeout(onLayoutChange, 360);
      }
    });
  });

  // 6. Botão flutuante discreto de WhatsApp (aparece apenas após sair do Hero)
  const floatingWa = document.getElementById('floating-whatsapp');
  const heroSection = document.getElementById('inicio');
  if (floatingWa) {
    if (!SITE_CONFIG.showFloatingWhatsapp) {
      floatingWa.hidden = true;
    } else if (heroSection) {
      const setFloatingVisible = (visible) => {
        floatingWa.classList.toggle('is-visible', visible);
        floatingWa.setAttribute('aria-hidden', String(!visible));
        floatingWa.tabIndex = visible ? 0 : -1;
      };

      setFloatingVisible(false);

      const heroObserver = new IntersectionObserver(
        (entries) => {
          const heroInView = Boolean(entries[0]?.isIntersecting);
          setFloatingVisible(!heroInView);
        },
        { threshold: 0.15 }
      );
      heroObserver.observe(heroSection);
    }
  }
}
