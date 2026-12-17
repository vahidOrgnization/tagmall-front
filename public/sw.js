/**
 * Service worker for Tagmall PWA.
 * Caches static assets and app shell; keeps API/data fresh for shopping flows.
 */

const CACHE_VERSION = "tagmall-v1";
const CACHE_STATIC = `${CACHE_VERSION}-static`;
const CACHE_RUNTIME = `${CACHE_VERSION}-runtime`;

const STATIC_ASSETS = [
  "/manifest.json",
  "/offline.html",
  "/assets/fonts/style.css",
  "/assets/images/fallback/avatar.png",
  "/assets/images/fallback/phone.png",
  "/assets/images/logo/main-logo.svg",
];

// Install: cache critical static assets for offline shell
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_STATIC)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => {}),
  );
});

// Activate: remove old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("tagmall-") && key !== CACHE_STATIC && key !== CACHE_RUNTIME,
            )
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

// Fetch: apply strategies by request type
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  // Same-origin only (skip cross-origin API in sw to keep cart/orders fresh)
  if (url.origin !== self.location.origin) return;

  const isSensitivePath = ["/auth", "/cart", "/profile", "/seller"].some(
    (path) => url.pathname === path || url.pathname.startsWith(`${path}/`),
  );

  if (isSensitivePath) {
    event.respondWith(fetch(request));
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Static assets: stale-while-revalidate; images are handled above.
  if (url.pathname.startsWith("/assets/") || url.pathname === "/manifest.json") {
    event.respondWith(staleWhileRevalidate(request, CACHE_RUNTIME));
    return;
  }

  // Next.js static chunks: stale-while-revalidate for offline app
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(staleWhileRevalidate(request, CACHE_RUNTIME));
    return;
  }

  // Navigations (HTML): do not cache; offline = offline page only
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match("/offline.html").then(
          (r) =>
            r ||
            new Response(offlinePage(), {
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }),
        ),
      ),
    );
    return;
  }

  // Do not persist dynamic same-origin responses in the service worker cache.
  event.respondWith(fetch(request));
});

function networkFirst(request) {
  return fetch(request);
}

function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then((cache) =>
    cache.match(request).then((cached) => {
      const fetched = fetch(request).then((res) => {
        if (res && res.status === 200) cache.put(request, res.clone());
        return res;
      });
      return cached || fetched;
    }),
  );
}

function offlinePage() {
  return `
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>تگ مال - آفلاین</title>
  <style>
    body { font-family: system-ui, sans-serif; text-align: center; padding: 2rem; background: #f5f5f5; }
    h1 { color: #333; }
    p { color: #666; }
  </style>
</head>
<body>
  <h1>اتصال اینترنت برقرار نیست</h1>
  <p>صفحه را بعد از اتصال مجدد رفرش کنید.</p>
  <button onclick="window.location.reload()">تلاش مجدد</button>
</body>
</html>`;
}
