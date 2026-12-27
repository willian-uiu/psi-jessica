import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  server: {
    // Evita falso positivo de 403 no dev server quando o caminho local contém ":"
    fs: {
      strict: false,
    },
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', 'gsap/ScrollTrigger'],
          three: ['three'],
        },
      },
    },
  },
});
