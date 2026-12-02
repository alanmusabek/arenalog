// A small in-memory cache for API answers.
//
// - If the same request is already running, the running Promise is reused (no duplicate request).
// - A successful answer is kept for 60 seconds, so going back to a page shows it instantly.
// - clearCache() throws the saved answers away (cache invalidation) — used by "Refresh".
//
// The second caching layer is the service worker (src/sw.js), which saves network answers
// on disk for offline use.

const MAX_AGE = 60 * 1000;
const saved = new Map(); // key -> { data, savedAt }
const running = new Map(); // key -> Promise

export function readCache(key) {
  const entry = saved.get(key);
  if (!entry || Date.now() - entry.savedAt > MAX_AGE) return undefined;
  return entry.data;
}

export function cachedRequest(key, request) {
  const cached = readCache(key);
  if (cached) return Promise.resolve(cached);
  if (running.has(key)) return running.get(key);

  const promise = request()
    .then((data) => {
      // An offline copy is not saved here, so it is reloaded as soon as we are online again.
      if (!data.fromCache) saved.set(key, { data, savedAt: Date.now() });
      return data;
    })
    .finally(() => running.delete(key));

  running.set(key, promise);
  return promise;
}

export function clearCache() {
  saved.clear();
}
