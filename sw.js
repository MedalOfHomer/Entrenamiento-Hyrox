// Guarda la app en el iPhone para que abra sin conexión y se actualice sola en segundo plano.
const C = "dorsal-app";
const F = ["./", "index.html", "manifest.json", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => Promise.all(F.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) return c.put(e.request, r.clone()).then(() => r); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
