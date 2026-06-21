const CACHE_NAME = "briana-v1"

const urlsToCache = [
  "/",
  "/app",
  "/app/tasks",
  "/app/rewards",
  "/app/estudio",
  "/app/profile",
  "/manifest.json",
]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  )
})

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  )
})
