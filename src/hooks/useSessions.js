import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as sessionsSlice from "../features/sessions/sessionsSlice";

// BUSINESS-LOGIC HOOK for the session history: list, personal records, games, delete.
export function useSessions() {
  const dispatch = useDispatch();
  const sessions = useSelector(sessionsSlice.selectSessions);
  const records = useSelector(sessionsSlice.selectRecords); // memoized selector

  const getSession = useCallback((id) => sessions.find((session) => session.id === id) ?? null, [sessions]);

  // Every logged result of one drill, oldest first (progress chart on the drill page).
  const historyOfDrill = useCallback(
    (drillId) =>
      sessions
        .flatMap((session) => (session.results || []).filter((r) => r.drillId === drillId && !r.skipped).map((result) => ({ result, date: session.date, sessionId: session.id })))
        .reverse(),
    [sessions],
  );

  const logGame = useCallback((values) => dispatch(sessionsSlice.logGame(values)).unwrap(), [dispatch]);
  const deleteSession = useCallback((id) => dispatch(sessionsSlice.deleteSession(id)).unwrap(), [dispatch]);

  return { sessions, records, getSession, historyOfDrill, logGame, deleteSession };
}
