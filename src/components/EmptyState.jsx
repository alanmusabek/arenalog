// Shown when a list has no items. `children` = optional buttons or links.
export default function EmptyState({ icon = "🗒️", title, text, children }) {
  return (
    <div className="state-box">
      <div className="state-icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      {text && <p className="muted">{text}</p>}
      {children && <div className="row center">{children}</div>}
    </div>
  );
}
