// Small formatting helpers used by several components.
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function formatNumber(value) {
  return new Intl.NumberFormat().format(value);
}
