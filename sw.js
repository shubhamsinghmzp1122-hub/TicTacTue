const CACHE_NAME = "tictactue-cache-v17";

const VIDEO_CACHE_NAME = "live-theme-videos-v1";
const OFFLINE_PAGE = "./offline.html";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./style.css",
  "./skins.css",
  "./game.js",
  "./trap.js",
  "./offline.html",
  "./js/firebase.js",
  "./js/ai.js",
  "./js/audio.js",
  "./js/modes.js",
  "./js/vfx.js",
  "./js/themes.js",
  "./js/social.js",
  "./js/badges.js",
  "./js/offline.js",
  "./js/coins.js",
  "./js/skins.js",
  "./js/wakelock.js"
];

// 1. Install: Core files + offline.html safe cache karo (ek file fail ho toh bhi SW crash nahi hoga)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// 2. Activate: Purana cache saaf karo, Live Weather videos safe rakho
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== VIDEO_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch: 3-Layer Offline Engine
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isFirebaseSdk =
    url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/");

  if (!isSameOrigin && !isFirebaseSdk) return;

  // Page navigation: 1) Network -> 2) Cached Game (Play Offline) -> 3) Emergency offline.html
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((networkResp) => {
          if (networkResp && networkResp.ok) {
            const copy = networkResp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return networkResp;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cachedGame = (await cache.match(event.request)) || (await cache.match("./index.html"));
          if (cachedGame) return cachedGame;
          return cache.match(OFFLINE_PAGE);
        })
    );
    return;
  }

  // Firebase SDK: Cache-First (offline mein ES module import crash rokne ke liye)
  if (isFirebaseSdk) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return resp;
        });
      })
    );
    return;
  }

  // Apni site ki JS/CSS/Assets: Network-First + Cache Fallback
  event.respondWith(
    fetch(event.request)
      .then((networkResp) => {
        if (networkResp && networkResp.ok) {
          const copy = networkResp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResp;
      })
      .catch(() => caches.match(event.request))
  );
});
