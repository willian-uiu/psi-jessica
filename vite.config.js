import { defineConfig } from 'vite';

// Injeta <link rel="preload" as="font"> automaticamente para as 2 fontes críticas do Hero
function preloadCriticalFonts() {
  const criticalPatterns = [
    /playfair-display-latin-600-normal.*\.woff2$/,
    /plus-jakarta-sans-latin-400-normal.*\.woff2$/,
  ];

  return {
    name: 'preload-critical-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const preloadTags = Object.keys(ctx.bundle)
          .filter((fileName) => criticalPatterns.some((re) => re.test(fileName)))
          .map(
            (fileName) =>
              `  <link rel="preload" href="/${fileName}" as="font" type="font/woff2" crossorigin>`
          );
        if (!preloadTags.length) return html;
        return html.replace('</head>', `${preloadTags.join('\n')}\n</head>`);
      },
    },
  };
}

export default defineConfig({
  base: '/',
  server: {
    // Evita falso positivo de 403 no dev server quando o caminho local contém ":"
    fs: {
      strict: false,
    },
  },
  plugins: [preloadCriticalFonts()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
});
