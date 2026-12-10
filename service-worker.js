const CACHE_NAME = "grygrupowe-shell-v5.15.161";
const SHELL = ["/", "/index.html", "/assets/icons/game-icon-512.png", "/assets/icons/game-icon-180.png", "/assets/share/playlist-cup-base.svg?v=20261013-1"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const contentType = response.headers.get("content-type") || "";
    const isScript = /\.m?js$/.test(url.pathname);
    const isStylesheet = url.pathname.endsWith(".css");
    if (response.ok && ((isScript && !/(?:java|ecma)script/i.test(contentType)) || (isStylesheet && !/text\/css/i.test(contentType)))) {
      return new Response("Missing or invalid static resource", { status:404, headers:{"content-type":"text/plain; charset=utf-8"} });
    }
    if (response.ok && (event.request.mode === "navigate" || /\.m?js$/.test(url.pathname) || url.pathname.endsWith(".css") || url.pathname.startsWith("/assets/icons/") || /^\/assets\/(?:impostor|quiz)\/[^/]+\.wav$/.test(url.pathname) || /^\/assets\/fronts\/[^/]+\.webp$/.test(url.pathname) || url.pathname === "/assets/share/playlist-cup-base.svg")) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    // HTML is only a navigation fallback. Returning it for audio or modules
    // breaks playback/imports with misleading MIME errors after reconnect.
    if (event.request.mode === "navigate") {
      const shell = await caches.match("/index.html");
      if (shell) return shell;
    }
    return Response.error();
  }));
});
