# Psicóloga Jéssica Alves da Costa — Landing Page

Site institucional estático ultraleve em direção **Editorial Orgânica (*Stone & Nogueira*)** da psicóloga clínica **Jéssica Alves da Costa (CRP 13/11854)**, publicado em `https://jessicalvespsi.com`.

## Stack e Performance

- **Vite 6** + **Tailwind CSS 3** (compilado, sem Play CDN)
- **Zero bibliotecas pesadas em runtime**:
  - **WebGL nativo leve (~1,5 KB gzip)** carregado sob demanda apenas em desktop `>= 768px` sem redução de movimento (véus orgânicos + partículas na paleta *Stone & Nogueira*, pausado via `IntersectionObserver`)
  - **CSS nativo (GPU) + `IntersectionObserver` + scroll rAF** para revelação mascarada, zoom-out de imagem, stagger, scrollspy e barra de progresso de leitura — respeitando `prefers-reduced-motion`
- **Fontes WOFF2 auto-hospedadas** (`@fontsource/playfair-display` e `@fontsource/plus-jakarta-sans`, apenas pesos usados, subset `latin` + preload automático das fontes críticas do Hero, zero requisição externa ao Google Fonts)
- **LCP e assets otimizados**: WebP responsivo (`480w` mobile + `840w` desktop) com `<link rel="preload" as="image">`, logos 100% vetoriais enxutas, `content-visibility: auto` e `public/_headers` com cache imutável para o **Cloudflare Pages**
- **Conformidade CFP e WCAG 2.2 AA**: Resolução CFP nº 010/2005 (Art. 20), Nota Técnica CFP nº 1/2022 e Resolução CFP nº 09/2024

## Desenvolvimento local

```bash
npm install
npm run dev
```

Build de produção (`dist/`):

```bash
npm run build
npm run preview
```

## Personalização rápida

Edite `src/config/site.js`:

- `SITE_CONFIG.whatsappUrl`: link único de WhatsApp usado em todos os CTAs (substitua o encurtador por `https://wa.me/55...` antes de publicar).
- `SITE_CONFIG.showFloatingWhatsapp`: habilita (`true`) ou desabilita (`false`) o botão flutuante discreto de WhatsApp pós-Hero.
- `EFFECTS_CONFIG.webgl` e `EFFECTS_CONFIG.motion`: opacidade, velocidade, partículas e ritmo de stagger.

## Deploy

- **Cloudflare Pages**: conecte o repositório com comando de build `npm run build` e diretório de saída `dist` (`public/_headers` aplica cache imutável e headers de segurança automaticamente).
- **GitHub Pages**: o workflow `.github/workflows/deploy.yml` publica `dist/` automaticamente ao fazer merge na `main` (selecione **GitHub Actions** como fonte em *Settings → Pages*).
