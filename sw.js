const CACHE = "kluzar-business-v1";
const STATIC = ["/", "/manifest.webmanifest", "/logo-green.png", "/favicon-green.png", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/og-image-green.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(STATIC)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;
  const exts = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".woff2", ".css", ".js"];
  const isAsset = url.pathname.startsWith("/assets/") || exts.some((x) => url.pathname.endsWith(x));
  if (isAsset) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    })));
    return;
  }
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match("/")));
  }
});
