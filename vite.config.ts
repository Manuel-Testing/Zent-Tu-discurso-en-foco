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
      // Estampa CACHE_VERSION del service worker con la versión de package.json
      // en cada build (v1.6.7): antes quedaba congelada y las cachés viejas no
      // se purgaban entre releases.
      {
        name: 'stamp-sw-version',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const swFile = path.resolve(import.meta.dirname, 'dist/sw.js');
          const pkgFile = path.resolve(import.meta.dirname, 'package.json');
          if (!fs.existsSync(swFile)) {
            return;
          }
          const {version} = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
          const sw = fs.readFileSync(swFile, 'utf8');
          fs.writeFileSync(
            swFile,
            sw.replace(/const CACHE_VERSION = ['"][^'"]*['"];/, `const CACHE_VERSION = 'zent-v${version}-1';`)
          );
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
