// قناة هجاار : garde l'app et les récitations sur l'appareil après le premier chargement.
const SHELL = "qh-shell-v1", AUD = "qh-audio-v1";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(["./", "./index.html", "./hafs.otf"])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = e.request.url;
  if (e.request.method !== "GET") return;
  if (u.startsWith("https://everyayah.com/")) {
    const key = u.split("#")[0];
    e.respondWith(caches.open(AUD).then(c => c.match(key).then(r => r || fetch(e.request).then(n => {
      if (n.status === 200 || n.type === "opaque") c.put(key, n.clone()).catch(() => {});
      return n;
    }))));
    return;
  }
  if (new URL(u).origin === location.origin) {
    // réseau d'abord (pour les mises à jour), cache si hors ligne
    e.respondWith(fetch(e.request).then(n => {
      if (n.ok) { const cl = n.clone(); caches.open(SHELL).then(c => c.put(e.request, cl)); }
      return n;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("./index.html"))));
  }
});
