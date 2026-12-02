import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useDrillFilters } from "../hooks/useDrillFilters";
import { useDrillList } from "../hooks/useDrills";
import { clearCache } from "../services/requestCache";
import DrillFilters from "../components/DrillFilters";
import DrillCard from "../components/DrillCard";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import CachedNotice from "../components/CachedNotice";
import OfflinePage from "./OfflinePage";

// ITEMS LIST page. Search, filters, sorting and paging live in the URL (useDrillFilters);
// the drills come from the API page by page (useDrillList).
export default function DrillsPage() {
  useDocumentTitle("Drills");
  const filters = useDrillFilters();
  const { drills, meta, loading, error, refetch, fromCache } = useDrillList(filters.query);

  function refresh() {
    clearCache(); // cache invalidation: forget saved answers and load fresh data
    refetch();
  }

  // Offline and the data was never saved on this device -> the dedicated offline page.
  if (error?.status === 0 && drills.length === 0) return <OfflinePage onRetry={refetch} />;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Drill library</h1>
          <p className="muted">130 drills for the gym, the court and the pitch.</p>
        </div>
        <button className="button" onClick={refresh} disabled={loading}>↻ Refresh</button>
      </div>

      <DrillFilters {...filters} />
      <CachedNotice show={fromCache} />

      <div className="row between results-bar" aria-live="polite">
        <span className="muted">{meta ? `${meta.total} drill${meta.total === 1 ? "" : "s"} found` : " "}</span>
        {loading && drills.length > 0 && <Spinner small label="Updating…" />}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={refetch} title="Could not load drills" />
      ) : loading && drills.length === 0 ? (
        <Spinner label="Loading drills…" />
      ) : drills.length === 0 ? (
        <EmptyState icon="🔍" title="No drills found" text="Try another search word or remove some filters.">
          <button className="button primary" onClick={filters.clear}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className={`card-grid ${loading ? "is-loading" : ""}`}>
          {drills.map((drill) => <DrillCard key={drill.id} drill={drill} />)}
        </div>
      )}

      {meta && !error && (
        <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(page) => filters.update({ page })} />
      )}
    </>
  );
}
