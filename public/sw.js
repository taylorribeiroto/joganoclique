// Service worker do Joga no Clique (PWA).
// - Navegações e dados do catálogo: network-first (nunca servir HTML/JSON
//   antigos de um deploy anterior — isso partia a SPA no PWA instalado),
//   fallback p/ cache só offline.
// - Assets com hash no nome: stale-while-revalidate.
// - Cache versionada: subir a versão a cada mudança de estratégia; a
//   ativação apaga caches antigas e assume as páginas abertas.
// - Nunca intercepta embeds de jogos nem domínios de terceiros.
const CACHE = 'jnc-v2'
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/manifest.webmanifest', '/favicon.svg'])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  const networkFirst = e.request.mode === 'navigate' || url.pathname.startsWith('/data/')
  if (networkFirst) {
    e.respondWith(fetch(e.request)
      .then(res => {
        // Só a shell '/' fica em cache (fallback offline); HTML de rotas
        // individuais nunca é reutilizado entre deploys.
        if (res.ok && url.pathname === '/') {
          const copy = res.clone(); caches.open(CACHE).then(c => c.put('/', copy))
        }
        if (res.ok && url.pathname.startsWith('/data/')) {
          const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy))
        }
        return res
      })
      .catch(async () => (await caches.match(e.request)) || (await caches.match('/')) || Response.error()))
    return
  }
  e.respondWith(caches.match(e.request).then(cached => {
    const network = fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)) }
      return res
    }).catch(() => cached)
    return cached || network
  }))
})
