// SESSIONS SLICE — trainings and games, and the CUSTOM BUSINESS OPERATION.
import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import * as sessionsService from "../../services/sessionsService";
import { buildTrainingSession, personalRecords } from "../../logic/training";
import { userDataCleared } from "../sharedActions";

// THE BUSINESS OPERATION: turn the logged results of a plan into a saved session.
// 1. builds the session: totals, calories (uses the body weight from the profile)
//    and new personal records (compares with the records from all earlier sessions);
// 2. saves the session and updates the plan (times completed, last date) in one batch.
export const finishTraining = createAsyncThunk("sessions/finishTraining", ({ plan, results, startedAt, durationMin, rating, notes }, { getState }) => {
  const state = getState();
  const session = buildTrainingSession({
    plan,
    results,
    startedAt,
    durationMin,
    rating,
    notes,
    bodyweightKg: state.profile.profile?.bodyweightKg ?? 75,
    oldRecords: selectRecords(state),
  });
  return sessionsService.finishTraining(state.auth.user.uid, session); // -> new session id
});

export const logGame = createAsyncThunk("sessions/logGame", (session, { getState }) =>
  sessionsService.logGame(getState().auth.user.uid, session),
);

export const deleteSession = createAsyncThunk("sessions/delete", (sessionId, { getState }) =>
  sessionsService.deleteSession(getState().auth.user.uid, sessionId),
);

const initialState = { items: [], loaded: false, error: "" };

const sessionsSlice = createSlice({
  name: "sessions",
  initialState,
  reducers: {
    sessionsReceived(state, action) {
      state.items = action.payload;
      state.loaded = true;
      state.error = "";
    },
    sessionsFailed(state, action) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userDataCleared, () => initialState);
  },
});

export const { sessionsReceived, sessionsFailed } = sessionsSlice.actions;
export default sessionsSlice.reducer;

export const selectSessions = (state) => state.sessions.items;
export const selectSessionById = (state, id) => state.sessions.items.find((session) => session.id === id) ?? null;

// createSelector = a memoized selector: records are recalculated only when the sessions change.
export const selectRecords = createSelector(selectSessions, personalRecords);
