// Service Worker: Seite offline verfügbar, Wetterdaten zuerst aus dem Netz.
const SHELL = "toadz-shell-v1", DATA = "toadz-data-v1";
const FILES = ["./", "manifest.webmanifest", "icons/toad.svg", "icons/icon-192.png", "icons/apple-touch-icon-180x180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== DATA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Netz zuerst, bei Erfolg Kopie speichern, ohne Netz die gespeicherte Kopie.
async function networkFirst(req, cacheName, key) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(key || req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key || req, { ignoreSearch: !!key });
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "api.open-meteo.com" || url.hostname === "ensemble-api.open-meteo.com") {
    e.respondWith(networkFirst(req, DATA));
  } else if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, SHELL, "./"));
  } else if (url.origin === location.origin || url.hostname.endsWith("gstatic.com") || url.hostname.endsWith("googleapis.com")) {
    e.respondWith(networkFirst(req, SHELL));
  }
});
