import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { finishTraining } from "../features/sessions/sessionsSlice";
import { selectRecords } from "../features/sessions/sessionsSlice";
import { createResult, resultError } from "../logic/training";
import { trainingDraft } from "../services/localStore";

// BUSINESS-LOGIC HOOK for the custom business feature: running a plan as a live session.
//
// 1. Starts with one result per drill, pre-filled with the plan's targets.
// 2. The user types what they really did. The draft is LOCAL state (only this screen needs
//    it) and is also saved on the device after every change, so a refresh loses nothing.
// 3. finish() checks the results and dispatches the finishTraining thunk (Redux), which
//    calculates totals, calories and records and saves everything to Firestore.
export function useTrainingSession(plan) {
  const dispatch = useDispatch();
  const uid = useSelector((state) => state.auth.user.uid);
  const records = useSelector(selectRecords);

  const [draft, setDraft] = useState(
    () => trainingDraft.get(uid, plan.id) ?? { startedAt: new Date().toISOString(), results: plan.items.map(createResult) },
  );

  useEffect(() => {
    trainingDraft.set(uid, plan.id, draft);
  }, [uid, plan.id, draft]);

  // Changes one result: updateResult(0, { made: 18 })
  const updateResult = useCallback((index, changes) => {
    setDraft((old) => ({ ...old, results: old.results.map((r, i) => (i === index ? { ...r, ...changes } : r)) }));
  }, []);

  // Changes one set of a strength/reps result: updateSet(0, 2, { weightKg: 60 })
  const updateSet = useCallback((index, setIndex, changes) => {
    setDraft((old) => ({
      ...old,
      results: old.results.map((r, i) => (i === index ? { ...r, sets: r.sets.map((s, j) => (j === setIndex ? { ...s, ...changes } : s)) } : r)),
    }));
  }, []);

  const addSet = useCallback((index) => {
    setDraft((old) => ({
      ...old,
      results: old.results.map((r, i) => (i === index ? { ...r, sets: [...r.sets, { ...r.sets[r.sets.length - 1] }] } : r)),
    }));
  }, []);

  const removeSet = useCallback((index) => {
    setDraft((old) => ({
      ...old,
      results: old.results.map((r, i) => (i === index && r.sets.length > 1 ? { ...r, sets: r.sets.slice(0, -1) } : r)),
    }));
  }, []);

  const errors = draft.results.map(resultError);
  const doneCount = draft.results.filter((r) => !r.skipped).length;

  async function finish({ durationMin, rating, notes }) {
    if (errors.some(Boolean)) throw new Error("Fix the highlighted results first.");
    if (doneCount === 0) throw new Error("Log at least one drill (not all can be skipped).");
    const sessionId = await dispatch(finishTraining({ plan, results: draft.results, startedAt: draft.startedAt, durationMin, rating, notes })).unwrap();
    trainingDraft.clear(uid, plan.id);
    return sessionId;
  }

  function discard() {
    trainingDraft.clear(uid, plan.id);
  }

  return { ...draft, errors, doneCount, records, updateResult, updateSet, addSet, removeSet, finish, discard };
}
