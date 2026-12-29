# Psicóloga Jéssica Alves da Costa — Landing Page

Vitrine institucional estática ultraleve da psicóloga clínica **Jéssica Alves da Costa (CRP 13/11854)** (`https://jessicalvespsi.com`), unificada visual e funcionalmente ao sistema de agendamento online [`agendamentoPSI-C-`](https://github.com/willian-uiu/agendamentoPSI-C-).

## Design System & Integração

- **Paridade visual total com `agendamento-web`**:
  - **Claro**: Linho quente (`#f7f3ec`), Papel (`#ffffff`), Superfície (`#f2ece1`), Café Expresso (`#4a2c19`) e Sálvia (`#2f5d47`).
  - **Escuro (`.dark`)**: Expresso profundo (`#16110f`), Superfície (`#211a16`), Areia suave (`#d8c1a2`) e Sálvia clara (`#8fc4a6`), seguindo o SO por padrão + toggle no cabeçalho sem flash branco.
  - **Tipografia**: `Fraunces` (títulos) + `Plus Jakarta Sans` (interface/corpo), auto-hospedadas em WOFF2 (`@fontsource`).
  - **Marca personalizada**: assinaturas oficiais vetoriais da Jéssica (`logo_jessica_escuro.svg` no claro / `logo_branco.svg` no escuro e rodapé).
- **Fluxo integrado ao `agendamentoPSI-C-`**:
  - CTA principal (**Agendar consulta online**) direcionado para `SITE_CONFIG.bookingUrl` (`https://agendamento.jessicalvespsi.com`).
  - Canal secundário + botão flutuante discreto para dúvidas via WhatsApp (`SITE_CONFIG.whatsappUrl`).
  - Seções *Como Funciona* e *FAQ* alinhadas às regras reais do sistema (agenda pública em tempo real, Google + Pix ou cartão de crédito, convite Google Agenda, reagendamento ≥ 2h, cancelamento ≥ 12h e link LGPD `/privacidade`), em conformidade com o CFP (Resolução nº 010/2005 Art. 20, Nota Técnica nº 1/2022 e Resolução nº 09/2024).

## Stack e Performance

- **Vite 6** + **Tailwind CSS 3** (compilado, sem Play CDN)
- **Zero bibliotecas pesadas em runtime**:
  - **WebGL nativo leve (~2,5 KB gzip)** carregado sob demanda apenas em desktop `>= 768px` sem redução de movimento e sincronizado com o tema Claro/Escuro
  - **CSS nativo (GPU) + `IntersectionObserver` + scroll rAF** (sem GSAP, respeitando `prefers-reduced-motion`)
- **LCP e assets otimizados**: WebP responsivo (`480w` mobile + `840w` desktop) com `<link rel="preload" as="image">`, preload automático das 2 fontes WOFF2 críticas do Hero, logos vetoriais puras, `content-visibility: auto` e `public/_headers` para o **Cloudflare Pages**.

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

- `SITE_CONFIG.bookingUrl` / `privacyUrl`: URL do sistema `agendamentoPSI-C-` (padrão `https://agendamento.jessicalvespsi.com`).
- `SITE_CONFIG.whatsappUrl`: link direto de WhatsApp (`https://wa.me/...`) usado em todos os CTAs secundários.
- `SITE_CONFIG.showFloatingWhatsapp`: habilita (`true`) ou desabilita (`false`) o botão flutuante discreto de WhatsApp pós-Hero.
- `EFFECTS_CONFIG.webgl` e `EFFECTS_CONFIG.motion`: opacidade, velocidade, partículas e ritmo de stagger.

## Deploy

- **Cloudflare Workers (Static Assets / Workers Builds)**: configurado em `wrangler.jsonc` (`assets.directory = "./dist"`, com suporte a `previews`). Em *Settings → Build*: Build command `npm run build`, Deploy command `npx wrangler deploy` e Non-production branch deploy command `npx wrangler preview` (`public/_headers` aplica cache imutável e headers de segurança automaticamente).
- **GitHub Pages**: o workflow `.github/workflows/deploy.yml` publica `dist/` automaticamente ao fazer merge na `main` (selecione **GitHub Actions** como fonte em *Settings → Pages*).
