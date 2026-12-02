import { useState } from "react";
import { Link, useParams } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useDrill } from "../hooks/useDrills";
import { usePlans } from "../hooks/usePlans";
import { useSessions } from "../hooks/useSessions";
import { METRIC_LABELS } from "../services/drillOptions";
import { formatScore, scoreOf } from "../logic/training";
import { formatDate } from "../logic/format";
import FavoriteButton from "../components/FavoriteButton";
import SportBadge from "../components/SportBadge";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import CachedNotice from "../components/CachedNotice";
import BarChart from "../components/BarChart";
import OfflinePage from "./OfflinePage";

function targetText(drill) {
  const t = drill.target;
  if (drill.metric === "strength") return `${t.sets} × ${t.reps} @ ${t.weightKg} kg`;
  if (drill.metric === "accuracy") return `${t.attempts} attempts`;
  if (drill.metric === "reps") return `${t.sets} × ${t.reps} reps`;
  return `${t.minutes} minutes`;
}

// ITEM DETAILS page: one drill, loaded separately from the list by its id.
export default function DrillDetailsPage() {
  const { drillId } = useParams();
  const { drill, loading, error, refetch, fromCache } = useDrill(drillId);
  useDocumentTitle(drill?.name ?? "Drill");

  if (loading) return <Spinner label="Loading drill…" />;
  if (error?.status === 404) {
    return (
      <EmptyState icon="🤷" title="Drill not found" text={`There is no drill with id "${drillId}".`}>
        <Link className="button primary" to="/drills">Back to all drills</Link>
      </EmptyState>
    );
  }
  if (error?.status === 0) return <OfflinePage onRetry={refetch} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  // The 9 fields shown in the facts list.
  const facts = [
    ["Sport", drill.sport],
    ["Skill", drill.skill],
    ["Equipment", drill.equipment],
    ["Difficulty", drill.difficulty],
    ["Intensity", drill.intensity],
    ["Players", drill.players],
    ["Duration", `${drill.durationMin} min`],
    ["Logged as", METRIC_LABELS[drill.metric]],
    ["Default target", targetText(drill)],
    ["Energy cost", `${drill.met} MET · ≈ ${Math.round(drill.met * 75 * (drill.durationMin / 60))} kcal at 75 kg`],
    ["Popularity", `${drill.popularity} / 100`],
    ["Rating", `★ ${drill.rating} / 5`],
  ];

  return (
    <>
      <Link to=".." relative="path" className="back-link">← All drills</Link>
      <CachedNotice show={fromCache} />
      <section className={`card details-hero accent-${drill.sport.toLowerCase()}`}>
        <div className="row between">
          <SportBadge sport={drill.sport} />
          <FavoriteButton drill={drill} withLabel />
        </div>
        <h1>{drill.name}</h1>
        <p className="lead">{drill.description}</p>
      </section>

      <div className="details-grid">
        <section className="card">
          <h2>Facts</h2>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
        <section className="card">
          <h2>How to do it</h2>
          <ol className="numbered">{drill.instructions.map((step) => <li key={step}>{step}</li>)}</ol>
          <h3>Coaching tips</h3>
          <ul>{drill.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        </section>
      </div>

      <AddToPlan drill={drill} />
      <DrillProgress drill={drill} />
    </>
  );
}

// "Add this drill to one of my plans" — connects the drill (API) with a plan (Firestore).
function AddToPlan({ drill }) {
  const { user } = useAuth();
  const { plans, addDrillToPlan } = usePlans();
  const { notify } = useToast();
  const [planId, setPlanId] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <section className="card callout">
        <p><Link to="/login">Log in</Link> to add this drill to a training plan and track your progress.</p>
      </section>
    );
  }

  async function add() {
    const plan = plans.find((p) => p.id === planId);
    setBusy(true);
    try {
      await addDrillToPlan(plan.id, drill);
      notify(`${drill.name} added to "${plan.name}"`);
      setPlanId("");
    } catch (err) {
      // A business-rule error (rejectWithValue) is a string; anything else is a save error.
      notify(typeof err === "string" ? err : "Could not add the drill. Try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card callout">
      <h2>Add to a plan</h2>
      <div className="row">
        <select aria-label="Choose a plan" value={planId} onChange={(e) => setPlanId(e.target.value)} disabled={plans.length === 0}>
          <option value="">{plans.length ? "Choose a plan…" : "You have no plans yet"}</option>
          {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} ({plan.items.length} drills)</option>)}
        </select>
        <button className="button primary" onClick={add} disabled={!planId || busy}>{busy ? "Adding…" : "Add"}</button>
        <span className="muted">or</span>
        <Link className="button" to={`/plans/new?drill=${drill.id}`}>New plan with this drill</Link>
      </div>
    </section>
  );
}

// The user's own results for this drill (from their sessions).
function DrillProgress({ drill }) {
  const { user } = useAuth();
  const { records, historyOfDrill } = useSessions();
  if (!user) return null;

  const history = historyOfDrill(drill.id);
  const record = records[drill.id];
  const rows = history.slice(-8).map(({ result, date }) => ({
    label: new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short" }),
    value: scoreOf(result),
  }));

  return (
    <section className="card">
      <h2>Your progress</h2>
      {history.length === 0 ? (
        <p className="muted">You have not logged this drill yet. Add it to a plan and start a session.</p>
      ) : (
        <>
          <p>
            Logged <strong>{history.length}</strong> time{history.length > 1 ? "s" : ""}.
            {record && <> Personal record: <strong>{formatScore(drill.metric, record.score)}</strong> on {formatDate(record.date)}.</>}
          </p>
          <BarChart rows={rows} unit={drill.metric === "accuracy" ? "%" : ""} />
        </>
      )}
    </section>
  );
}
