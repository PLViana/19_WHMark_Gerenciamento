const CACHE_NAME = 'whmark-pwa-v8';
const APP_SHELL = [
  './',
  './painel.html',
  './index.html',
  './painel.html',
  './manifest.webmanifest',
  './css/global.css',
  './css/painel.css',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './requisicoes/api.js',
  './requisicoes/login.js',
  './js/get_user.js',
  './js/logout.js',
  './js/main.js',
  './js/state/store.js',
  './js/services/api.js',
  './js/services/mockData.js',
  './js/utils/format.js',
  './js/utils/theme.js',
  './js/utils/toast.js',
  './js/components/layout.js',
  './js/components/modals.js',
  './js/components/ordersCard.js',
  './js/components/storeLinkWidget.js',
  './js/pages/dashboard.js',
  './js/pages/pedidos.js',
  './js/pages/catalogo.js',
  './js/pages/agenda.js',
  './js/pages/financeiro.js',
  './js/pages/vitrine.js',
  './js/pages/configuracoes.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
