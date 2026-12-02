import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useSessions } from "../hooks/useSessions";
import { formatScore, scoreOf } from "../logic/training";
import { formatDate, formatNumber } from "../logic/format";
import SportBadge from "../components/SportBadge";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

const RATINGS = { 5: "🔥 Great", 4: "💪 Good", 3: "🙂 Okay", 2: "😮‍💨 Hard", 1: "🥵 Very hard" };

// The result of a session: totals, every drill's result and the new personal records.
export default function SessionDetailsPage() {
  const { sessionId } = useParams();
  const { getSession, deleteSession } = useSessions();
  const session = getSession(sessionId);
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  useDocumentTitle(session?.title ?? "Session");

  if (!session) {
    return (
      <EmptyState icon="🤷" title="Session not found" text="It may have been deleted.">
        <Link className="button primary" to="/history">Back to history</Link>
      </EmptyState>
    );
  }

  async function remove() {
    setConfirmOpen(false);
    try {
      await deleteSession(session.id);
      notify("Session deleted");
      navigate("/history");
    } catch {
      notify("Could not delete the session.", "error");
    }
  }

  const isGame = session.type === "game";

  return (
    <>
      <Link to="/history" className="back-link">← History</Link>
      {location.state?.justFinished && (
        <div className="celebration" role="status">
          🎉 Great work! Session saved{session.newRecords.length > 0 && ` with ${session.newRecords.length} new personal record${session.newRecords.length > 1 ? "s" : ""}`}.
        </div>
      )}

      <div className="page-header">
        <div>
          <p className="eyebrow">{isGame ? "Game" : "Training session"}</p>
          <h1>{session.title}</h1>
          <p className="muted">{formatDate(session.date)} · {RATINGS[session.rating]}{session.pending && " · ⏳ waiting to sync"}</p>
        </div>
        <button className="button ghost-danger" onClick={() => setConfirmOpen(true)}>Delete</button>
      </div>

      {isGame ? <GameSummary session={session} /> : <TrainingSummary session={session} />}

      {session.notes && <section className="card"><h2>Notes</h2><p>{session.notes}</p></section>}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this session?"
        text="It will be removed from your history, dashboard and records. This cannot be undone."
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

function TrainingSummary({ session }) {
  const { totals } = session;
  return (
    <>
      <div className="stat-grid">
        <StatCard icon="⏱" label="Minutes" value={session.durationMin} />
        <StatCard icon="🔥" label="Calories (est.)" value={session.calories} />
        <StatCard icon="🏋️" label="Volume lifted" value={`${formatNumber(totals.volumeKg)} kg`} />
        <StatCard icon="🎯" label="Shots / passes made" value={totals.attempted ? `${totals.made}/${totals.attempted}` : "—"} hint={totals.attempted ? `${Math.round((totals.made / totals.attempted) * 100)}% accuracy` : ""} />
      </div>

      {session.newRecords.length > 0 && (
        <section className="card records-card">
          <h2>🏅 New personal records</h2>
          <ul>
            {session.newRecords.map((record) => (
              <li key={record.drillId}>
                <Link to={`/drills/${record.drillId}`}>{record.name}</Link>: <strong>{formatScore(record.metric, record.score)}</strong>
                <span className="muted"> {record.previous === null ? "(first time)" : `(was ${formatScore(record.metric, record.previous)})`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Results</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Drill</th><th>Sport</th><th>What you did</th><th>Score</th></tr></thead>
            <tbody>
              {session.results.map((result) => (
                <tr key={result.drillId} className={result.skipped ? "muted" : ""}>
                  <td><Link to={`/drills/${result.drillId}`}>{result.name}</Link></td>
                  <td><SportBadge sport={result.sport} /></td>
                  <td>{describe(result)}</td>
                  <td>{result.skipped ? "—" : formatScore(result.metric, scoreOf(result))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function describe(result) {
  if (result.skipped) return "Skipped";
  if (result.metric === "strength") return result.sets.map((s) => `${s.reps}×${s.weightKg}kg`).join(", ");
  if (result.metric === "reps") return result.sets.map((s) => `${s.reps}`).join(" + ") + " reps";
  if (result.metric === "accuracy") return `${result.made} of ${result.attempted}`;
  return `${result.minutes} min`;
}

function GameSummary({ session }) {
  const { game } = session;
  return (
    <>
      <section className={`card scoreboard outcome-${game.outcome.toLowerCase()}`}>
        <SportBadge sport={game.sport} />
        <div className="score">{game.teamScore} : {game.opponentScore}</div>
        <div><strong>{game.outcome}</strong> vs {game.opponent}</div>
      </section>
      <div className="stat-grid">
        <StatCard icon="⏱" label="Minutes played" value={session.durationMin} />
        <StatCard icon="🔥" label="Calories (est.)" value={session.calories} />
        {Object.entries(game.stats).map(([name, value]) => (
          <StatCard key={name} icon="📈" label={name[0].toUpperCase() + name.slice(1)} value={value} />
        ))}
      </div>
    </>
  );
}
