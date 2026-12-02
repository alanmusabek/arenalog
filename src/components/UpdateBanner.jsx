import { useServiceWorker } from "../hooks/useServiceWorker";

// Shown when a new version of the app has been downloaded by the service worker.
export default function UpdateBanner() {
  const { updateReady, update } = useServiceWorker();
  if (!updateReady) return null;
  return (
    <div className="update-banner" role="alert">
      <span>A new version of ArenaLog is ready.</span>
      <button className="button primary small" onClick={update}>Update now</button>
    </div>
  );
}
