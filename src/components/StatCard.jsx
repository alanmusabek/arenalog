// One number on the dashboard, e.g. "12 sessions".
export default function StatCard({ label, value, hint, icon }) {
  return (
    <div className="card stat-card">
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {hint && <span className="muted small-text">{hint}</span>}
    </div>
  );
}
