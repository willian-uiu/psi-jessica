import { SITE_CONFIG } from '../config/site.js';

const THEME_STORAGE_KEY = 'psi-jessica-theme';

/**
 * Inicializa links integrados ao agendamento-web, alternador de tema Claro/Escuro,
 * header compacto, menu mobile acessível, acordeão de FAQ e WhatsApp flutuante pós-Hero.
 */
export function initInteractions({ onLayoutChange } = {}) {
  // 1. Sincroniza links centralizados a partir de SITE_CONFIG
  document.querySelectorAll('[data-cta="booking"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.bookingUrl);
  });
  document.querySelectorAll('[data-cta="whatsapp"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.whatsappUrl);
  });
  document.querySelectorAll('[data-link="privacy"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.privacyUrl);
  });
  document.querySelectorAll('[data-link="instagram"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.instagramUrl);
  });
  document.querySelectorAll('[data-link="lattes"]').forEach((el) => {
    el.setAttribute('href', SITE_CONFIG.lattesUrl);
  });

  // 2. Alternador de tema Claro/Escuro (padrão do SO + persistência em localStorage)
  const themeBtn = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('icon-theme-sun');
  const iconMoon = document.getElementById('icon-theme-moon');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const applyTheme = (isDark) => {
    document.documentElement.classList.toggle('dark', isDark);
    iconSun?.classList.toggle('hidden', !isDark);
    iconMoon?.classList.toggle('hidden', isDark);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
      themeBtn.setAttribute('title', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#16110f' : '#f7f3ec');
    }
  };

  applyTheme(document.documentElement.classList.contains('dark'));

  themeBtn?.addEventListener('click', () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    applyTheme(nextDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? 'dark' : 'light');
    } catch {
      // Ignora em navegação privada restrita
    }
  });

  darkQuery.addEventListener('change', (event) => {
    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      saved = null;
    }
    if (!saved) applyTheme(event.matches);
  });

  // 3. Ano dinâmico no rodapé
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 4. Header fino que compacta suavemente ao rolar
  const header = document.getElementById('main-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // 5. Menu Mobile acessível (fecha em clique de link, Escape e resize para desktop)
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

    mobileMenu.querySelectorAll('.mobile-nav-link, [data-cta]').forEach((link) => {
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

  // 6. Acordeão acessível do FAQ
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

  // 7. Botão flutuante discreto de WhatsApp (aparece apenas após sair do Hero)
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
