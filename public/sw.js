const CACHE = "vedi-public-v2";
const PUBLIC_PAGES = new Set(["/", "/contact", "/privacy", "/terms"]);
const PUBLIC_ASSETS = ["/vedoy-robot-cutout.png", "/vedoy-logo-dark.png", "/vedoy-logo-light.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(["/", ...PUBLIC_ASSETS])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("vedi-") && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search) return;

  const publicPage = request.mode === "navigate" && PUBLIC_PAGES.has(url.pathname);
  const publicAsset = PUBLIC_ASSETS.includes(url.pathname) ||
    url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/fonts/");
  if (!publicPage && !publicAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      return await cache.match(request) || Response.error();
    }
  })());
});
