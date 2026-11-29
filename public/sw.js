const CACHE_NAME = 'atq-offline-v2';
const PRECACHE = ['/manifest.json', '/assets/img/icon-pwa.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function ehRecursoRapido(pathname) {
  return pathname.startsWith('/css/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/js/') ||
    pathname.startsWith('/data/') ||
    pathname === '/api/extras-dados';
}

function respostaValidaParaCache(pathname, res) {
  if (!res || res.status !== 200 || res.type !== 'basic') return false;
  const ct = String(res.headers.get('content-type') || '').toLowerCase();
  if (pathname.startsWith('/js/')) return ct.includes('javascript');
  if (pathname.startsWith('/data/') || pathname === '/api/extras-dados') return ct.includes('json');
  return true;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/quimicobot-ia') || url.pathname.startsWith('/api/scanner-rotulo')) return;

  // Stale-While-Revalidate para CSS, JS, imagens e JSON (abre instantaneo do cache e atualiza em segundo plano)
  if (ehRecursoRapido(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const rede = fetch(req).then((res) => {
            if (respostaValidaParaCache(url.pathname, res)) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          }).catch(() => cached);
          return cached || rede;
        })
      )
    );
    return;
  }

  // Network-First para paginas HTML (sempre atualizadas, com fallback offline)
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/')))
  );
});