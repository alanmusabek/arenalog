import { Link } from "react-router";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

// The dedicated OFFLINE page. Shown at /offline, and by data pages when the data they need
// is not available without internet. (public/offline.html is the version without React,
// served by the service worker if even the app itself cannot be loaded.)
export default function OfflinePage({ onRetry }) {
  useDocumentTitle("Offline");
  const online = useOnlineStatus();

  return (
    <section className="state-box offline-page">
      <div className="state-icon" aria-hidden="true">📡</div>
      <h1>{online ? "You are back online" : "You are offline"}</h1>
      <p>
        {online
          ? "The connection is back. Try again to load the page."
          : "This page needs data that has not been saved on this device yet."}
      </p>
      <div className="card prose left">
        <h2>What still works offline</h2>
        <ul>
          <li>Drills and drill pages you opened before (saved by the service worker).</li>
          <li>Your plans, history, dashboard and profile (saved by Firestore on this device).</li>
          <li>Running a training session — results are saved as a draft and synced later.</li>
          <li>Creating or editing plans — changes are uploaded when you reconnect.</li>
        </ul>
      </div>
      <div className="row center">
        {onRetry && <button className="button primary" onClick={onRetry}>Try again</button>}
        <Link className="button" to="/">Home</Link>
        <Link className="button" to="/dashboard">My dashboard</Link>
      </div>
    </section>
  );
}
