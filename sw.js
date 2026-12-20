// قناة هجاار : garde l'app et les récitations sur l'appareil après le premier chargement.
const SHELL = "qh-shell-v2", AUD = "qh-audio-v1";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(["./index.html", "./hafs.otf"])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("qh-shell-") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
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
    // toujours la dernière version en ligne ; la copie gardée sert seulement hors ligne
    const fresh = e.request.mode === "navigate" ? fetch(e.request.url, {cache: "no-store"}) : fetch(e.request);
    e.respondWith(fresh.then(n => {
      if (n.ok) { const cl = n.clone(); caches.open(SHELL).then(c => c.put(e.request.mode === "navigate" ? "./index.html" : e.request, cl)); }
      return n;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("./index.html"))));
  }
});
