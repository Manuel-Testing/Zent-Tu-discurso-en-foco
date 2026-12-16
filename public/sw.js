/* Zent — Service Worker (PWA offline).
 * Tras la primera visita, la app funciona 100% sin conexión: el shell, los
 * assets con hash y las fuentes quedan en caché; los datos viven en
 * localStorage (no los toca este SW).
 * CACHE_VERSION se estampa sola en cada build con la versión de
 * package.json (plugin `stamp-sw-version` de vite.config.ts): no la edites
 * a mano aquí; el valor de este archivo fuente es solo un marcador. */

const CACHE_VERSION = 'zent-dev';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/zent-192.png',
  './icons/zent-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function isFontRequest(url) {
  return url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Navegaciones: red primero (detecta actualizaciones), con respaldo al shell cacheado.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Assets del mismo origen (JS/CSS/imágenes con hash) y fuentes de Google: caché primero.
  if (url.origin === self.location.origin || isFontRequest(url)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
