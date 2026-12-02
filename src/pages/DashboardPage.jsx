import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useDashboard } from "../hooks/useDashboard";
import { formatNumber } from "../logic/format";
import { SPORTS } from "../services/drillOptions";
import StatCard from "../components/StatCard";
import BarChart from "../components/BarChart";
import SessionCard from "../components/SessionCard";
import EmptyState from "../components/EmptyState";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 0, label: "All time" },
];

// DASHBOARD: statistics calculated from the user's real sessions.
// The range and sport buttons filter everything; clicking a bar opens the matching records.
export default function DashboardPage() {
  useDocumentTitle("Dashboard");
  const navigate = useNavigate();
  const [days, setDays] = useState(30); // local UI state: only this page needs it
  const [sport, setSport] = useState("");
  const { stats, recent, isEmpty } = useDashboard({ days, sport });

  if (isEmpty) {
    return (
      <EmptyState icon="📊" title="Your dashboard is empty" text="Finish a training session or log a game and your statistics appear here.">
        <Link className="button primary" to="/plans">Create or start a plan</Link>
        <Link className="button" to="/history/new-game">Log a game</Link>
      </EmptyState>
    );
  }

  const goalPercent = Math.min(100, Math.round((stats.thisWeek / stats.weeklyGoal) * 100));

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <div className="row">
          <div className="segmented" role="group" aria-label="Time range">
            {RANGES.map((range) => (
              <button key={range.days} className={days === range.days ? "is-active" : ""} aria-pressed={days === range.days} onClick={() => setDays(range.days)}>
                {range.label}
              </button>
            ))}
          </div>
          <div className="segmented" role="group" aria-label="Sport">
            {["", ...SPORTS].map((name) => (
              <button key={name || "all"} className={sport === name ? "is-active" : ""} aria-pressed={sport === name} onClick={() => setSport(name)}>
                {name || "All"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="card goal-card">
        <div className="row between">
          <strong>This week: {stats.thisWeek} of {stats.weeklyGoal} planned sessions</strong>
          <Link to="/profile" className="small-text">Change goal</Link>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={goalPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Weekly goal">
          <span style={{ width: `${goalPercent}%` }} />
        </div>
      </section>

      <div className="stat-grid">
        <StatCard icon="📅" label="Sessions" value={stats.sessionCount} />
        <StatCard icon="⏱" label="Hours trained" value={stats.hours} />
        <StatCard icon="🔥" label="Calories burned" value={formatNumber(stats.calories)} />
        <StatCard icon="🎯" label="Shot & pass accuracy" value={stats.accuracy === null ? "—" : `${stats.accuracy}%`} hint={stats.attempted ? `${stats.made} of ${stats.attempted}` : "no accuracy drills yet"} />
        <StatCard icon="🏋️" label="Kilograms lifted" value={formatNumber(stats.volumeKg)} />
        <StatCard icon="🏅" label="Personal records" value={stats.records} />
        <StatCard icon="🏆" label="Games W–D–L" value={`${stats.wins}–${stats.draws}–${stats.losses}`} />
      </div>

      <div className="details-grid">
        <section className="card">
          <h2>Minutes by sport</h2>
          <p className="muted small-text">Click a sport to see its sessions.</p>
          <BarChart
            rows={stats.bySport.map((row) => ({ ...row, className: `fill-${row.label.toLowerCase()}` }))}
            unit=" min"
            onSelect={(row) => navigate(`/history?sport=${row.label}${days ? `&days=${days}` : ""}`)}
          />
        </section>
        <section className="card">
          <h2>Sessions per week</h2>
          <p className="muted small-text">Last 8 weeks{sport && ` · ${sport}`}</p>
          <BarChart rows={stats.perWeek} emptyText="No sessions in the last 8 weeks." />
        </section>
        <section className="card">
          <h2>Most trained skills</h2>
          <p className="muted small-text">Click a skill to find more drills for it.</p>
          <BarChart
            rows={stats.skills}
            unit="×"
            emptyText="No training sessions in this period."
            onSelect={(row) => navigate(`/drills?sport=${row.sport}&skill=${encodeURIComponent(row.skill)}`)}
          />
        </section>
        <section className="card">
          <div className="row between">
            <h2>Recent activity</h2>
            <Link to="/history" className="small-text">All history →</Link>
          </div>
          {recent.length === 0 ? <p className="muted">Nothing in this period.</p> : (
            <div className="stack">{recent.map((session) => <SessionCard key={session.id} session={session} />)}</div>
          )}
        </section>
      </div>
    </>
  );
}
