import { useOnlineStatus } from "../hooks/useOnlineStatus";

// Full-width bar under the navigation while there is no internet.
export default function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div className="offline-banner" role="status">
      You are offline. Saved pages and your data still work — new changes sync when you reconnect.
    </div>
  );
}
