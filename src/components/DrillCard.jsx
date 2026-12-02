import { Link } from "react-router";
import FavoriteButton from "./FavoriteButton";
import SportBadge from "./SportBadge";

// A card in the drills catalog.
export default function DrillCard({ drill }) {
  return (
    <article className={`card drill-card accent-${drill.sport.toLowerCase()}`}>
      <div className="row between">
        <SportBadge sport={drill.sport} />
        <FavoriteButton drill={drill} />
      </div>
      <h3>
        <Link to={`/drills/${drill.id}`} className="stretched-link">{drill.name}</Link>
      </h3>
      <p className="muted">{drill.skill} · {drill.equipment}</p>
      <div className="tags">
        <span className={`tag level-${drill.difficulty.toLowerCase()}`}>{drill.difficulty}</span>
        <span className="tag">{drill.intensity} intensity</span>
        <span className="tag">{drill.players}</span>
      </div>
      <div className="card-footer muted">
        <span>⏱ {drill.durationMin} min</span>
        <span>★ {drill.rating}</span>
        <span>🔥 {drill.popularity}</span>
      </div>
    </article>
  );
}
