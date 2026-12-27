# Psicóloga Jéssica Alves da Costa — Landing Page

Site institucional estático em direção **Editorial Orgânica** da psicóloga clínica **Jéssica Alves da Costa (CRP 13/11854)**, publicado em `https://jessicalvespsi.com`.

## Stack e Arquitetura

- **Vite 6** + **Tailwind CSS 3** (compilado, sem Play CDN)
- **Paleta Editorial Orgânica**: linho `#F7F3EC`, marfim `#EDE6DA`, espresso `#3B2B20`/`#2E2118`, terracota `#875F45` e azul-ardósia `#4A6680` com contraste WCAG 2.2 AA/AAA
- **Tipografia**: `Playfair Display` (títulos) + `Plus Jakarta Sans` (corpo e UI)
- **GSAP + ScrollTrigger**: revelação mascarada de títulos, revelação de imagens (`clip-path` + zoom-out), barra de progresso de leitura e scrollspy — sem *scroll hijacking* e respeitando `prefers-reduced-motion`
- **Three.js** carregado sob demanda (lazy-loaded apenas em desktop `>= 768px` sem redução de movimento): ondas orgânicas suaves em `NormalBlending` + partículas translúcidas em terracota sobre o Split Hero claro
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
- `EFFECTS_CONFIG.three` e `EFFECTS_CONFIG.gsap`: intensidade, velocidade, quantidade de partículas e durações das animações.

## Deploy

- **Cloudflare Pages**: conecte o repositório com comando de build `npm run build` e diretório de saída `dist`.
- **GitHub Pages**: o workflow `.github/workflows/deploy.yml` publica `dist/` automaticamente ao fazer merge na `main` (basta selecionar **GitHub Actions** como fonte em *Settings → Pages*).
