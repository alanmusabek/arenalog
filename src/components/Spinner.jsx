// Loading indicator. `label` is read by screen readers and shown under the spinner.
export default function Spinner({ label = "Loading…", small = false }) {
  return (
    <div className={small ? "spinner-row" : "spinner-box"} role="status">
      <span className="spinner" aria-hidden="true" />
      <span className={small ? "" : "muted"}>{label}</span>
    </div>
  );
}
