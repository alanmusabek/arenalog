// THE SERVICE WORKER. It runs in the background, between the app and the network.
// It is not bundled with the app: "npm run build" copies it to dist/sw.js and fills in
// the version number and the list of built files (see vite.config.js).
//
// Caching strategies:
//   App shell (HTML, JS, CSS, icons) → saved on install, served CACHE-FIRST
//   Drill data (api/drills.json)     → NETWORK-FIRST, the saved copy is used offline
//   Page navigations                 → app shell; offline.html if even that is missing
//   Firebase / Google requests       → not touched (Firestore has its own offline cache)

const VERSION = "__VERSION__";
const SHELL_CACHE = `arenalog-shell-${VERSION}`;
const DATA_CACHE = "arenalog-data";

const SHELL_FILES = [
  "./",
  "index.html",
  "offline.html",
  "manifest.json",
  "favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  ...__BUILD_FILES__,
];

// 1. INSTALL: download and save the app shell.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      // cache: "reload" skips the browser's HTTP cache, so an old file is never saved.
      cache.addAll([...new Set(SHELL_FILES)].map((file) => new Request(file, { cache: "reload" }))),
    ),
  );
  // No skipWaiting() here: the new version waits until the user clicks "Update now".
});

// 2. ACTIVATE: delete the app shells of old versions (cache invalidation on update).
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== SHELL_CACHE && name !== DATA_CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

// The "Update now" button sends this message to the waiting service worker.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

// 3. FETCH: decide where every request is answered from.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only our own GET requests. Firebase (login, Firestore) goes straight to the network.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(appShell(request));
  } else if (url.pathname.endsWith("/api/drills.json")) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(cacheFirst(request));
  }
});

// Pages: the saved index.html (the app handles routing), otherwise the network,
// otherwise the offline page.
async function appShell(request) {
  const cached = await caches.match("index.html", { ignoreSearch: true });
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    return caches.match("offline.html");
  }
}

// CACHE-FIRST: JS, CSS and images never change under the same name, so the saved copy is used.
async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

// NETWORK-FIRST: try to get fresh data; save it; use the saved copy when offline.
async function networkFirst(request) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (!cached) return new Response(JSON.stringify({ message: "Offline" }), { status: 503 });
    // Mark the answer, so the app can show "showing the copy saved on this device".
    const headers = new Headers(cached.headers);
    headers.set("X-From-Cache", "true");
    return new Response(cached.body, { status: 200, headers });
  }
}
