// The build prepends the version and URL-to-integrity manifest.
const prefix = 'eight-second-echo-precache-'
const cacheName = prefix + version

self.addEventListener('install', event => {
  // One batch rejects mixed deployments without disturbing the active cache.
  const requests = Object.entries(assets).map(([path, integrity]) =>
    new Request(new URL(path, self.location.origin), {
      cache: 'reload', mode: 'same-origin', redirect: 'error', integrity,
    }))
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)))
})

// Let existing games close before activation and removal of their assets.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith(prefix) && name !== cacheName)
    .map(name => caches.delete(name)))))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.search) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!Object.hasOwn(assets, path)) return

  event.respondWith(caches.open(cacheName)
    .then(cache => cache.match(path))
    .then(response => response ?? fetch(request)))
})
