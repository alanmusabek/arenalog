// Small notice shown when data came from the service worker cache (no internet).
export default function CachedNotice({ show }) {
  if (!show) return null;
  return <p className="notice">📦 You are offline — showing the copy saved on this device.</p>;
}
