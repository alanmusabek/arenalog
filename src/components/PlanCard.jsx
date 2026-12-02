import { Link } from "react-router";
import SportBadge from "./SportBadge";
import { formatDate } from "../logic/format";

// One training plan with its actions (start / edit / delete).
export default function PlanCard({ plan, onDelete }) {
  const sports = [...new Set(plan.items.map((item) => item.sport))];
  return (
    <article className="card plan-card">
      <div className="row between">
        <h3>{plan.name}</h3>
        {plan.pending && <span className="tag" title="Saved on this device, will sync when online">⏳ syncing</span>}
      </div>
      <div className="tags">
        {sports.map((sport) => <SportBadge key={sport} sport={sport} />)}
        <span className="tag">{plan.goal}</span>
        <span className="tag">{plan.day}</span>
      </div>
      <ol className="plan-items">
        {plan.items.map((item) => <li key={item.drillId}>{item.name}</li>)}
      </ol>
      <p className="muted small-text">
        Done {plan.timesCompleted}× {plan.lastCompletedAt && `· last on ${formatDate(plan.lastCompletedAt)}`}
      </p>
      <div className="row">
        <Link className="button primary" to={`/train/${plan.id}`}>▶ Start session</Link>
        <Link className="button" to={`/plans/${plan.id}/edit`}>Edit</Link>
        <button className="button ghost-danger" onClick={() => onDelete(plan)}>Delete</button>
      </div>
    </article>
  );
}
