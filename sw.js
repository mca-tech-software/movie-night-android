/**
 * Movie Night — Service Worker (Relative Paths)
 * Manual user-approved updates: never calls skipWaiting() automatically.
 */
const CACHE_NAME = "movie-night-v14";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=14",
  "./storage.js?v=14",
  "./importer.js?v=14",
  "./app.js?v=14",
  "./manifest.json?v=14",
  "./icon-192.png?v=14",
  "./icon-512.png?v=14",
  "./icon-maskable-512.png?v=14"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const isNavigation =
    event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html");

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const contentType = response.headers.get("content-type") || "";
          // Never cache an HTML error/fallback page under a JS/CSS/image/JSON asset URL
          if (isNavigation || !contentType.includes("text/html")) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (isNavigation) return caches.match("./index.html");
          return new Response("", { status: 503, statusText: "Offline" });
        })
      )
  );
});
