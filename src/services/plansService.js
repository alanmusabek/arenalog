// Firestore: training plans — the SECONDARY ENTITY with full CRUD.
// Path: users/{uid}/plans/{planId}  (security rules: only the owner can read or write)
//
// @typedef {Object} Plan
// @property {string} id
// @property {string} name
// @property {string} goal        e.g. "Strength", "Shooting accuracy"
// @property {string} day         planned weekday or "Any day"
// @property {string} notes
// @property {PlanItem[]} items   the drills of the plan (1–12)
// @property {number} timesCompleted
// @property {string|null} lastCompletedAt
// @property {string} createdAt
// @property {string} updatedAt
//
// @typedef {Object} PlanItem
// @property {number} drillId     link to the primary entity (Drill.id)
// @property {string} name
// @property {string} sport
// @property {string} skill
// @property {string} metric      "strength" | "accuracy" | "reps" | "time"
// @property {number} met
// @property {Object} target      { sets, reps, weightKg } | { attempts } | { sets, reps } | { minutes }
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { now, save, toItem } from "./firestoreHelpers";

const plansRef = (uid) => collection(db, "users", uid, "plans");
const planRef = (uid, planId) => doc(db, "users", uid, "plans", planId);

// READ (live): calls onChange with the whole list every time something changes.
export function watchPlans(uid, onChange, onError) {
  const plansQuery = query(plansRef(uid), orderBy("createdAt", "desc"));
  return onSnapshot(plansQuery, { includeMetadataChanges: true }, (snapshot) => onChange(snapshot.docs.map(toItem)), onError);
}

// CREATE — doc() creates the id on the device, so this also works offline.
export async function createPlan(uid, values) {
  const newPlan = doc(plansRef(uid));
  const time = now();
  await save(setDoc(newPlan, { ...values, timesCompleted: 0, lastCompletedAt: null, createdAt: time, updatedAt: time }));
  return newPlan.id;
}

// UPDATE
export function updatePlan(uid, planId, values) {
  return save(updateDoc(planRef(uid, planId), { ...values, updatedAt: now() }));
}

// DELETE
export function deletePlan(uid, planId) {
  return save(deleteDoc(planRef(uid, planId)));
}
