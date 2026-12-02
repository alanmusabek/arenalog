import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useDrill } from "../hooks/useDrills";
import { planItemFromDrill, usePlans } from "../hooks/usePlans";
import { hasErrors, validatePlan } from "../logic/validation";
import FormField from "../components/FormField";
import DrillPicker from "../components/DrillPicker";
import TargetFields from "../components/TargetFields";
import SportBadge from "../components/SportBadge";
import EmptyState from "../components/EmptyState";

const GOALS = ["Strength", "Muscle building", "Shooting accuracy", "Ball skills", "Speed & conditioning", "Game preparation", "Recovery"];
const DAYS = ["Any day", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const EMPTY_PLAN = { name: "", goal: "", day: "Any day", notes: "", items: [] };

// CREATE (/plans/new) and UPDATE (/plans/:planId/edit) of a training plan.
export default function PlanFormPage() {
  const { planId } = useParams();
  const isEdit = Boolean(planId);
  const { getPlan, createPlan, updatePlan } = usePlans();
  const existing = isEdit ? getPlan(planId) : null;
  useDocumentTitle(isEdit ? "Edit plan" : "New plan");

  if (isEdit && !existing) {
    return (
      <EmptyState icon="🤷" title="Plan not found" text="It may have been deleted.">
        <Link className="button primary" to="/plans">Back to my plans</Link>
      </EmptyState>
    );
  }

  // `key` makes React start a fresh form when switching between plans.
  return <PlanForm key={planId ?? "new"} existing={existing} onSave={(values) => (isEdit ? updatePlan(planId, values) : createPlan(values))} />;
}

function PlanForm({ existing, onSave }) {
  const navigate = useNavigate();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState(() => (existing ? { ...EMPTY_PLAN, ...existing } : EMPTY_PLAN));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // "New plan with this drill" from the drill page: /plans/new?drill=12
  const startDrillId = existing ? null : searchParams.get("drill");
  const { drill: startDrill } = useDrill(startDrillId);
  useEffect(() => {
    if (startDrill) setValues((old) => (old.items.length ? old : { ...old, items: [planItemFromDrill(startDrill)] }));
  }, [startDrill]);

  const set = (field, value) => {
    setValues((old) => ({ ...old, [field]: value }));
    setErrors((old) => ({ ...old, [field]: undefined }));
  };

  const setItems = (items) => set("items", items);
  const addDrill = (drill) => setItems([...values.items, planItemFromDrill(drill)]);
  const removeItem = (index) => setItems(values.items.filter((_, i) => i !== index));
  const updateTarget = (index, target) => setItems(values.items.map((item, i) => (i === index ? { ...item, target } : item)));
  const move = (index, step) => {
    const items = [...values.items];
    [items[index], items[index + step]] = [items[index + step], items[index]];
    setItems(items);
  };

  async function submit(event) {
    event.preventDefault();
    const found = validatePlan(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const { name, goal, day, notes, items } = values;
      await onSave({ name: name.trim(), goal, day, notes: notes.trim(), items });
      notify(existing ? "Plan updated" : "Plan created");
      navigate("/plans");
    } catch {
      notify("Could not save the plan. Try again.", "error");
      setBusy(false);
    }
  }

  return (
    <form className="plan-form" onSubmit={submit} noValidate>
      <div className="page-header">
        <h1>{existing ? `Edit “${existing.name}”` : "New training plan"}</h1>
      </div>

      <section className="card form-grid">
        <FormField label="Plan name" value={values.name} onChange={(e) => set("name", e.target.value)} error={errors.name} placeholder="e.g. Leg day + free throws" />
        <FormField as="select" label="Goal" value={values.goal} onChange={(e) => set("goal", e.target.value)} error={errors.goal}>
          <option value="">Choose a goal…</option>
          {GOALS.map((goal) => <option key={goal}>{goal}</option>)}
        </FormField>
        <FormField as="select" label="Planned day" value={values.day} onChange={(e) => set("day", e.target.value)}>
          {DAYS.map((day) => <option key={day}>{day}</option>)}
        </FormField>
        <FormField as="textarea" label="Notes (optional)" rows={2} value={values.notes} onChange={(e) => set("notes", e.target.value)} error={errors.notes} hint={`${values.notes.length}/300`} />
      </section>

      <section className="card">
        <h2>Drills ({values.items.length}/12)</h2>
        {errors.items && <p className="field-error" role="alert">{errors.items}</p>}
        {values.items.length === 0 && <p className="muted">No drills yet — search below and add some.</p>}
        <ol className="plan-editor">
          {values.items.map((item, index) => (
            <li key={item.drillId} className="plan-editor-row">
              <div className="grow">
                <strong>{item.name}</strong>
                <div className="tags"><SportBadge sport={item.sport} /><span className="tag">{item.skill}</span></div>
              </div>
              <TargetFields item={item} onChange={(target) => updateTarget(index, target)} />
              <div className="row">
                <button type="button" className="button small" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${item.name} up`}>↑</button>
                <button type="button" className="button small" onClick={() => move(index, 1)} disabled={index === values.items.length - 1} aria-label={`Move ${item.name} down`}>↓</button>
                <button type="button" className="button small ghost-danger" onClick={() => removeItem(index)} aria-label={`Remove ${item.name}`}>✕</button>
              </div>
            </li>
          ))}
        </ol>
        <h3>Add drills</h3>
        <DrillPicker selectedIds={values.items.map((item) => item.drillId)} onAdd={addDrill} />
      </section>

      <div className="row end sticky-actions">
        <Link className="button" to="/plans">Cancel</Link>
        <button className="button primary" disabled={busy}>{busy ? "Saving…" : existing ? "Save changes" : "Create plan"}</button>
      </div>
    </form>
  );
}
