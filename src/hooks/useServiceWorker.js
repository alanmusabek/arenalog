import { useEffect, useState } from "react";

// Registers the service worker (only in the built app) and tells when a new version
// of the app is downloaded and waiting. update() activates it and reloads the page.
export function useServiceWorker() {
  const [waitingWorker, setWaitingWorker] = useState(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("./sw.js").then((registration) => {
      if (registration.waiting) setWaitingWorker(registration.waiting);
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        newWorker.addEventListener("statechange", () => {
          // "installed" while an old worker still controls the page = an update is ready.
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) setWaitingWorker(newWorker);
        });
      });
    });
  }, []);

  function update() {
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload());
    waitingWorker.postMessage("SKIP_WAITING");
  }

  return { updateReady: Boolean(waitingWorker), update };
}
