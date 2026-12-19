const CACHE = "p27-1.0.0";
const BASE = ["./", "index.html", "app.css?v=1.0.0", "app.js?v=1.0.0", "plan.json", "manifest.webmanifest", "icon-192.png", "badge.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname === "api.github.com") return;
  if (u.origin === location.origin) { // red primero (para ver cambios), caché si no hay red
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: u.pathname.endsWith("plan.json") }).then(r => r || caches.match("index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com|i\.ytimg\.com|google\.com\/s2/.test(u.href)) { // caché primero
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => { const c = x.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return x; })));
  }
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Plan 2027", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Plan 2027", {
    body: d.body || "", icon: "icon-192.png", badge: "badge.png", image: d.image, tag: d.tag || "plan",
    renotify: false, silent: !!d.silent, vibrate: d.silent ? [] : [60], data: { url: d.url || "./#hoy", hecho: d.hecho },
    actions: d.hecho ? [{ action: "hecho", title: "✅ Ya lo hice" }, { action: "abrir", title: "Abrir" }] : [{ action: "abrir", title: "Abrir" }],
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const { url, hecho } = e.notification.data || {};
  const destino = e.action === "hecho" && hecho ? "./#hecho=" + hecho : url || "./#hoy";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => new URL(x.url).pathname.startsWith(self.registration.scope.replace(location.origin, "")));
    if (c) { if (e.action === "hecho" && hecho) c.postMessage({ hecho }); return c.focus(); }
    return self.clients.openWindow(destino);
  }));
});
