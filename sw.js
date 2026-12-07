const CACHE_NAME = "epargne-pro-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/en/",
  "/en/index.html",
  "/ar/",
  "/ar/index.html",
  "/manifest.json",
  "/assets/style.css?v=ac264ce9",
  "/assets/i18n.fr.js?v=ac264ce9",
  "/assets/i18n.en.js?v=ac264ce9",
  "/assets/i18n.ar.js?v=ac264ce9",
  "/assets/calc.js?v=ac264ce9",
  "/assets/app.js?v=ac264ce9",
  "/assets/consent.js?v=ac264ce9"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      });
    })
  );
});