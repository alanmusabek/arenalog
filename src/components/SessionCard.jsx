import { Link } from "react-router";
import SportBadge from "./SportBadge";
import { formatDate } from "../logic/format";


// One row in the history / recent activity lists.
export default function SessionCard({ session }) {
  const isGame = session.type === "game";
  const sports = isGame ? [session.game.sport] : session.sports;
  return (
    <Link to={`/history/${session.id}`} className="card session-card">
      <div className="session-icon" aria-hidden="true">{isGame ? "🏆" : "📋"}</div>
      <div className="grow">
        <strong>{session.title}</strong>
        <div className="muted small-text">
          {formatDate(session.date)} · {session.durationMin} min · {session.calories} kcal
          {session.pending && " · ⏳ waiting to sync"}
        </div>
        <div className="tags">
          {sports.map((sport) => <SportBadge key={sport} sport={sport} />)}
          {isGame && <span className={`tag outcome-${session.game.outcome.toLowerCase()}`}>{session.game.outcome} {session.game.teamScore}–{session.game.opponentScore}</span>}
          {!isGame && session.newRecords.length > 0 && <span className="tag tag-gold">🏅 {session.newRecords.length} new record{session.newRecords.length > 1 ? "s" : ""}</span>}
        </div>
      </div>
    </Link>
  );
}
