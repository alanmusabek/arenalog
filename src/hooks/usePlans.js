import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as plans from "../features/plans/plansSlice";

// BUSINESS-LOGIC HOOK for training plans (the CRUD entity).
// Every action returns a Promise that rejects on error (.unwrap()), so pages can use try/catch.
export function usePlans() {
  const dispatch = useDispatch();
  const list = useSelector(plans.selectPlans);

  const getPlan = useCallback((planId) => list.find((plan) => plan.id === planId) ?? null, [list]);
  const createPlan = useCallback((values) => dispatch(plans.createPlan(values)).unwrap(), [dispatch]);
  const updatePlan = useCallback((planId, values) => dispatch(plans.updatePlan({ planId, values })).unwrap(), [dispatch]);
  const deletePlan = useCallback((planId) => dispatch(plans.deletePlan(planId)).unwrap(), [dispatch]);
  const addDrillToPlan = useCallback((planId, drill) => dispatch(plans.addDrillToPlan({ planId, drill })).unwrap(), [dispatch]);

  return { plans: list, getPlan, createPlan, updatePlan, deletePlan, addDrillToPlan };
}

export { planItemFromDrill } from "../features/plans/plansSlice";
