// Firestore: sessions — the THIRD RESOURCE (the custom business feature).
// Path: users/{uid}/sessions/{sessionId}
//
// A session is created in two ways:
//   1. "training" — the user runs one of their plans and logs a result for every drill.
//      finishTraining() saves the session AND updates the plan (timesCompleted,
//      lastCompletedAt) in ONE batch, so both changes happen together or not at all.
//   2. "game"     — the user logs a basketball or football game with personal stats.
//
// @typedef {Object} Session
// @property {string} id
// @property {"training"|"game"} type
// @property {string} title          plan name or "vs <opponent>"
// @property {string} date           ISO date
// @property {number} durationMin
// @property {number} calories
// @property {string[]} sports       sports that were trained/played
// @property {number} rating         1–5, how it felt
// @property {string} notes
// @property {string|null} planId    (training) link to the secondary entity
// @property {DrillResult[]} results (training) one result per drill — linked by drillId
// @property {Object} totals         (training) { volumeKg, made, attempted, reps, minutes }
// @property {Object[]} newRecords   (training) personal records beaten in this session
// @property {Object} game           (game) { sport, opponent, outcome, teamScore, opponentScore, stats }
import { collection, deleteDoc, doc, increment, onSnapshot, orderBy, query, setDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { now, save, toItem } from "./firestoreHelpers";

const sessionsRef = (uid) => collection(db, "users", uid, "sessions");

export function watchSessions(uid, onChange, onError) {
  const sessionsQuery = query(sessionsRef(uid), orderBy("date", "desc"));
  return onSnapshot(sessionsQuery, { includeMetadataChanges: true }, (snapshot) => onChange(snapshot.docs.map(toItem)), onError);
}

// The business operation: save the session and update the plan together.
export async function finishTraining(uid, session) {
  const sessionDoc = doc(sessionsRef(uid));
  const batch = writeBatch(db);
  batch.set(sessionDoc, { ...session, type: "training", createdAt: now() });
  batch.update(doc(db, "users", uid, "plans", session.planId), {
    timesCompleted: increment(1),
    lastCompletedAt: session.date,
  });
  await save(batch.commit());
  return sessionDoc.id;
}

export async function logGame(uid, session) {
  const sessionDoc = doc(sessionsRef(uid));
  await save(setDoc(sessionDoc, { ...session, type: "game", createdAt: now() }));
  return sessionDoc.id;
}

export function deleteSession(uid, sessionId) {
  return save(deleteDoc(doc(db, "users", uid, "sessions", sessionId)));
}
