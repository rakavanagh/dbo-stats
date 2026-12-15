// DBO Live Stats service worker: keeps the app working with no connection.
// VERSION is set by deploy.sh (YYYY.M.D.N); a new one makes phones download the update.
const VERSION = "dbo-stats-2026.12.14.20";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" skips the browser's HTTP cache (GitHub Pages allows 10 minutes of it),
  // so a new version never stores an old copy of a file.
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first: the app must open instantly in a gym with no signal.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true})
    .then(hit => hit || fetch(e.request)));
});
