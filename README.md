# Psicóloga Jéssica Alves da Costa — Landing Page

Site institucional estático em direção **Editorial Orgânica (*Stone & Nogueira*)** da psicóloga clínica **Jéssica Alves da Costa (CRP 13/11854)**, publicado em `https://jessicalvespsi.com`.

## Stack e Arquitetura

- **Vite 6** + **Tailwind CSS 3** (compilado, sem Play CDN)
- **Paleta *Stone & Nogueira*** (extraída do retrato oficial `perfil.webp` e da marca): pedra/porcelana `#F6F4F1`, pedra suave `#ECE8E2`, cacau-carvão `#241F1D`/`#1D1917`, acento único em nogueira `#6E4F3F` (contraste 7,36:1 com branco) e detalhes em taupe `#9A8478`
- **Tipografia**: `Playfair Display` (títulos) + `Plus Jakarta Sans` (corpo e UI)
- **Three.js** carregado sob demanda (lazy-loaded apenas em desktop `>= 768px` sem redução de movimento): escultura orgânica 3D em ritmo de respiração no Split Hero com fallback leve em SVG/CSS no mobile e em `prefers-reduced-motion`
- **GSAP + ScrollTrigger**: revelação mascarada de títulos, revelação de imagem em **Sobre Mim**, barra de progresso de leitura e scrollspy — sem *scroll hijacking* e respeitando `prefers-reduced-motion`
- **Conformidade CFP**: Resolução CFP nº 010/2005 (Art. 20), Nota Técnica CFP nº 1/2022 e Resolução CFP nº 09/2024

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
- `EFFECTS_CONFIG.three` e `EFFECTS_CONFIG.gsap`: velocidade de respiração, deformação, resposta ao mouse e durações das animações.

## Deploy

- **Cloudflare Pages**: conecte o repositório com comando de build `npm run build` e diretório de saída `dist`.
- **GitHub Pages**: o workflow `.github/workflows/deploy.yml` publica `dist/` automaticamente ao fazer merge na `main` (basta selecionar **GitHub Actions** como fonte em *Settings → Pages*).
