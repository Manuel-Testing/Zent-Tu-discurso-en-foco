import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({command}) => {
  // Base '/zent/' para GitHub Pages en builds de producción (cambia 'zent' por el nombre de tu repo o usa VITE_BASE_PATH).
  // En desarrollo local / AI Studio (command === 'serve') mantiene '/' para no romper la vista previa.
  const base = process.env.VITE_BASE_PATH || (command === 'build' ? '/zent/' : '/');

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and ensures a 404.html SPA fallback exists for GitHub Pages.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const indexFile = path.join(distDir, 'index.html');
          const notFoundFile = path.join(distDir, '404.html');
          if (fs.existsSync(indexFile)) {
            fs.copyFileSync(indexFile, notFoundFile);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Permitir previews del sandbox (Arena/e2b.app) además de localhost en desarrollo.
      allowedHosts: ['.e2b.app', 'localhost'],
    },
  };
});
