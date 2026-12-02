import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useSessions } from "../hooks/useSessions";
import { filterSessions } from "../logic/stats";
import { SPORTS } from "../services/drillOptions";
import SessionCard from "../components/SessionCard";
import EmptyState from "../components/EmptyState";
import FormField from "../components/FormField";

// All sessions of the user. The filters are in the URL, so the dashboard can link here
// (e.g. /history?sport=Basketball) and the Back button works.
export default function HistoryPage() {
  useDocumentTitle("History");
  const { sessions } = useSessions();
  const [searchParams, setSearchParams] = useSearchParams();
  const sport = searchParams.get("sport") || "";
  const type = searchParams.get("type") || "";
  const days = Number(searchParams.get("days")) || 0;

  const visible = useMemo(
    () => filterSessions(sessions, { sport, days }).filter((session) => !type || session.type === type),
    [sessions, sport, days, type],
  );

  function setFilter(name, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Training history</h1>
          <p className="muted">{visible.length} of {sessions.length} sessions</p>
        </div>
        <div className="row">
          <Link className="button" to="/history/new-game">🏆 Log a game</Link>
          <Link className="button primary" to="/plans">▶ Start training</Link>
        </div>
      </div>

      <div className="card filter-grid small-filters">
        <FormField as="select" label="Sport" value={sport} onChange={(e) => setFilter("sport", e.target.value)}>
          <option value="">All sports</option>
          {SPORTS.map((s) => <option key={s}>{s}</option>)}
        </FormField>
        <FormField as="select" label="Type" value={type} onChange={(e) => setFilter("type", e.target.value)}>
          <option value="">Trainings and games</option>
          <option value="training">Trainings</option>
          <option value="game">Games</option>
        </FormField>
        <FormField as="select" label="Period" value={days} onChange={(e) => setFilter("days", e.target.value === "0" ? "" : e.target.value)}>
          <option value={0}>All time</option>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </FormField>
      </div>

      {sessions.length === 0 ? (
        <EmptyState icon="🗓️" title="No sessions yet" text="Start a plan or log a game — it will show up here.">
          <Link className="button primary" to="/plans">Go to my plans</Link>
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState icon="🔍" title="Nothing matches these filters">
          <button className="button" onClick={() => setSearchParams({})}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className="stack">
          {visible.map((session) => <SessionCard key={session.id} session={session} />)}
        </div>
      )}
    </>
  );
}
