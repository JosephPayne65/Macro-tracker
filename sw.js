importScripts("/push-handler.js");

const CACHE_NAME = "macro-tracker-v6";
const ASSETS = ["/", "/index.html", "/app.js", "/manifest.json", "/icon-192.png"];

// Files whose URL includes a fixed version number never change, so they can always open from the saved copy.
const VERSIONED_HOSTS = ["cdnjs.cloudflare.com", "www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

const save = (key, res) => {
  if (res && (res.ok || res.type === "opaque")) {
    const copy = res.clone();
    caches.open(CACHE_NAME).then((c) => c.put(key, copy)).catch(() => {});
  }
  return res;
};

// Use the network if it answers within `ms`, otherwise open from the saved copy right away.
// The saved copy is refreshed in the background either way, so updates arrive by the next open.
function fastNetwork(e, key, ms) {
  const net = fetch(e.request, { cache: "no-store" }).then((res) => save(key, res));
  e.waitUntil(net.catch(() => {}));
  return caches.match(key).then((hit) => {
    if (!hit) return net;
    const timeout = new Promise((res) => setTimeout(() => res(hit), ms));
    return Promise.race([net.catch(() => hit), timeout]);
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // App shell on this site
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/")) return; // live data: never cached
    if (req.mode === "navigate" || url.pathname === "/" || url.pathname === "/index.html") {
      e.respondWith(fastNetwork(e, "/index.html", 1000));
      return;
    }
    if (url.pathname === "/app.js") {
      e.respondWith(fastNetwork(e, "/app.js", 1500));
      return;
    }
    if (/\.(png|json|js)$/.test(url.pathname)) {
      e.respondWith(caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => save(req, res));
        e.waitUntil(net.catch(() => {}));
        return hit || net;
      }));
    }
    return;
  }

  // React, Firebase SDK and fonts: pinned versions, so the saved copy is always right
  if (VERSIONED_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => save(req, res))));
    return;
  }

  // Everything else (Firebase data, Google Fit, food searches, sign-in) goes straight to the network, uncached.
});
