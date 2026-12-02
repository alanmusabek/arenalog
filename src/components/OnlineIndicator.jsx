import { useOnlineStatus } from "../hooks/useOnlineStatus";

// Online/offline status shown in the navigation bar.
export default function OnlineIndicator() {
  const online = useOnlineStatus();
  return (
    <span className={`online-dot ${online ? "is-online" : "is-offline"}`} role="status" title={online ? "Online" : "Offline"}>
      <span aria-hidden="true" />
      {online ? "Online" : "Offline"}
    </span>
  );
}
