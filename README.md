# Psicóloga Jéssica Alves da Costa — Landing Page

Site institucional estático da psicóloga clínica **Jéssica Alves da Costa (CRP 13/11854)**, publicado em `https://jessicalvespsi.com`.

## Stack

- **Vite 6** + **Tailwind CSS 3** (compilado, sem Play CDN)
- **GSAP + ScrollTrigger** para coreografia de entrada, parallax e scrollspy (com respeito a `prefers-reduced-motion`)
- **Three.js** carregado sob demanda (lazy-loaded apenas em desktop `>= 768px` sem redução de movimento) para camada ambiental sutil no Hero
- **WCAG 2.2 AA** e adequação às normas do CFP (Resolução CFP nº 010/2005 Art. 20, Nota Técnica CFP nº 1/2022 e Resolução CFP nº 09/2024)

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
- `EFFECTS_CONFIG.three` e `EFFECTS_CONFIG.gsap`: intensidade, velocidade, quantidade de partículas e durações das animações.

## Deploy

- **Cloudflare Pages**: conecte o repositório com comando de build `npm run build` e diretório de saída `dist`.
- **GitHub Pages**: o workflow `.github/workflows/deploy.yml` publica `dist/` automaticamente ao fazer merge na `main` (basta selecionar **GitHub Actions** como fonte em *Settings → Pages*).
