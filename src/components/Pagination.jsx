// Previous / page numbers / Next. `onChange(page)` is called with the new page number.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  // Shows the first, the last and up to two pages around the current one: 1 … 4 5 6 … 11
  const pages = [];
  for (let number = 1; number <= totalPages; number++) {
    if (number === 1 || number === totalPages || Math.abs(number - page) <= 1) pages.push(number);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  return (
    <nav className="pagination" aria-label="Pages">
      <button className="button small" onClick={() => onChange(page - 1)} disabled={page === 1}>← Prev</button>
      {pages.map((number, index) =>
        number === "…" ? (
          <span key={`gap-${index}`} className="muted">…</span>
        ) : (
          <button
            key={number}
            className={`button small ${number === page ? "primary" : ""}`}
            onClick={() => onChange(number)}
            aria-current={number === page ? "page" : undefined}
          >
            {number}
          </button>
        ),
      )}
      <button className="button small" onClick={() => onChange(page + 1)} disabled={page === totalPages}>Next →</button>
    </nav>
  );
}
