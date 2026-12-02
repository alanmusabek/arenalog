import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useUserData } from "../hooks/useUserData";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePlans } from "../hooks/usePlans";
import { useTrainingSession } from "../hooks/useTrainingSession";
import ResultEditor from "../components/ResultEditor";
import FormField from "../components/FormField";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

// THE CUSTOM BUSINESS FEATURE: run a plan as a live training session.
export default function TrainingPage() {
  const { planId } = useParams();
  const { loading } = useUserData();
  const { getPlan } = usePlans();
  const plan = getPlan(planId);
  useDocumentTitle(plan ? `Training: ${plan.name}` : "Training");

  if (loading) return <Spinner label="Loading your plan…" />;
  if (!plan) {
    return (
      <EmptyState icon="🤷" title="Plan not found" text="This plan does not exist or was deleted.">
        <Link className="button primary" to="/plans">Back to my plans</Link>
      </EmptyState>
    );
  }
  return <TrainingRunner plan={plan} />;
}

function minutesSince(iso) {
  return Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

function TrainingRunner({ plan }) {
  const navigate = useNavigate();
  const { notify } = useToast();
  const session = useTrainingSession(plan);
  const [elapsed, setElapsed] = useState(() => minutesSince(session.startedAt));
  const [finish, setFinish] = useState({ durationMin: "", rating: 4, notes: "" });
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // A clock that updates every 30 seconds.
  useEffect(() => {
    const timer = setInterval(() => setElapsed(minutesSince(session.startedAt)), 30000);
    return () => clearInterval(timer);
  }, [session.startedAt]);

  async function submit(event) {
    event.preventDefault();
    const durationMin = Number(finish.durationMin || elapsed);
    if (!Number.isInteger(durationMin) || durationMin < 1 || durationMin > 600) {
      setFormError("Duration must be a whole number of minutes (1–600).");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const sessionId = await session.finish({ durationMin, rating: Number(finish.rating), notes: finish.notes });
      notify("Session saved! 💪");
      navigate(`/history/${sessionId}`, { state: { justFinished: true } });
    } catch (err) {
      setFormError(err.message);
      setBusy(false);
    }
  }

  function discard() {
    session.discard();
    notify("Session discarded");
    navigate("/plans");
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="page-header">
        <div>
          <p className="eyebrow">Live session</p>
          <h1>{plan.name}</h1>
          <p className="muted">
            ⏱ {elapsed} min · {session.doneCount}/{session.results.length} drills · your progress is saved on this device
          </p>
        </div>
        <button type="button" className="button ghost-danger" onClick={() => setConfirmDiscard(true)}>Discard</button>
      </div>

      <div className="result-list">
        {session.results.map((result, index) => (
          <ResultEditor
            key={result.drillId}
            result={result}
            index={index}
            error={session.errors[index]}
            record={session.records[result.drillId]}
            actions={session}
          />
        ))}
      </div>

      <section className="card finish-card">
        <h2>Finish the session</h2>
        <div className="form-grid">
          <FormField label="Duration (minutes)" type="number" min={1} placeholder={String(elapsed)} value={finish.durationMin} onChange={(e) => setFinish({ ...finish, durationMin: e.target.value })} hint={`Leave empty to use the timer (${elapsed} min).`} />
          <FormField as="select" label="How did it feel?" value={finish.rating} onChange={(e) => setFinish({ ...finish, rating: e.target.value })}>
            <option value={5}>🔥 Great</option>
            <option value={4}>💪 Good</option>
            <option value={3}>🙂 Okay</option>
            <option value={2}>😮‍💨 Hard</option>
            <option value={1}>🥵 Very hard</option>
          </FormField>
          <FormField as="textarea" rows={2} label="Notes (optional)" value={finish.notes} onChange={(e) => setFinish({ ...finish, notes: e.target.value })} />
        </div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="button primary big" disabled={busy}>{busy ? "Saving…" : "✅ Finish and save"}</button>
      </section>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard this session?"
        text="Everything you logged in this session will be lost."
        confirmLabel="Discard"
        onConfirm={discard}
        onCancel={() => setConfirmDiscard(false)}
      />
    </form>
  );
}
