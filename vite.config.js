import { defineConfig } from 'vite';

// base '/' porque se publica en un dominio propio (sheetline.buquesdeguerra.com)
export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
