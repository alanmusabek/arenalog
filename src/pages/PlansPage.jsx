import { useState } from "react";
import { Link } from "react-router";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePlans } from "../hooks/usePlans";
import PlanCard from "../components/PlanCard";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";

// SECONDARY ENTITY MANAGEMENT: the list of the user's training plans (Read + Delete here,
// Create + Update in PlanFormPage).
export default function PlansPage() {
  useDocumentTitle("My plans");
  const { plans, deletePlan } = usePlans();
  const { notify } = useToast();
  const [planToDelete, setPlanToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    setBusy(true);
    try {
      const { pending } = await deletePlan(planToDelete.id);
      notify(pending ? `"${planToDelete.name}" deleted — will sync when online` : `"${planToDelete.name}" deleted`);
      setPlanToDelete(null);
    } catch {
      notify("Could not delete the plan. Try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My training plans</h1>
          <p className="muted">Mix gym, basketball and football drills — then start a session.</p>
        </div>
        <Link className="button primary" to="/plans/new">+ New plan</Link>
      </div>

      {plans.length === 0 ? (
        <EmptyState icon="📋" title="No plans yet" text="Create your first plan from the drill library.">
          <Link className="button primary" to="/plans/new">Create a plan</Link>
          <Link className="button" to="/drills">Browse drills</Link>
        </EmptyState>
      ) : (
        <div className="card-grid wide">
          {plans.map((plan) => <PlanCard key={plan.id} plan={plan} onDelete={setPlanToDelete} />)}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(planToDelete)}
        title="Delete this plan?"
        text={`"${planToDelete?.name}" will be deleted. Sessions you already logged with it stay in your history.`}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPlanToDelete(null)}
      />
    </>
  );
}
