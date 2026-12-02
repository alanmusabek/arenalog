// A simple horizontal bar chart made of divs.
// rows: [{ label, value }]. If onSelect is given, every row is a button (interactive filter).
export default function BarChart({ rows, unit = "", onSelect, emptyText = "No data yet." }) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  if (max === 0) return <p className="muted">{emptyText}</p>;

  return (
    <ul className="bar-chart">
      {rows.map((row, index) => {
        const content = (
          <>
            <span className="bar-label">{row.label}</span>
            <span className="bar-track">
              <span className={`bar-fill ${row.className || ""}`} style={{ width: `${(row.value / max) * 100}%` }} />
            </span>
            <span className="bar-value">{row.value}{unit}</span>
          </>
        );
        return (
          <li key={`${row.label}-${index}`}>
            {onSelect ? (
              <button type="button" className="bar-row is-button" onClick={() => onSelect(row)} title={`Show ${row.label}`}>
                {content}
              </button>
            ) : (
              <div className="bar-row">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
