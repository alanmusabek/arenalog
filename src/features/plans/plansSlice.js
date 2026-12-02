// PLANS SLICE — training plans (the CRUD entity).
// READ: a Firestore listener sends the whole list with plansReceived() on every change.
// CREATE / UPDATE / DELETE: thunks call the Firestore service; the listener then updates
// `items`, so the list is never changed by hand in two places.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as plansService from "../../services/plansService";
import { userDataCleared } from "../sharedActions";

const uidOf = (getState) => getState().auth.user.uid;

export const createPlan = createAsyncThunk("plans/create", (values, { getState }) =>
  plansService.createPlan(uidOf(getState), values),
);

export const updatePlan = createAsyncThunk("plans/update", ({ planId, values }, { getState }) =>
  plansService.updatePlan(uidOf(getState), planId, values),
);

export const deletePlan = createAsyncThunk("plans/delete", (planId, { getState }) =>
  plansService.deletePlan(uidOf(getState), planId),
);

// Adds one drill (from the API) to an existing plan — with business rules.
export const addDrillToPlan = createAsyncThunk("plans/addDrill", ({ planId, drill }, { getState, rejectWithValue }) => {
  const plan = selectPlanById(getState(), planId);
  if (plan.items.some((item) => item.drillId === drill.id)) return rejectWithValue(`${drill.name} is already in "${plan.name}".`);
  if (plan.items.length >= 12) return rejectWithValue("A plan can have at most 12 drills.");
  return plansService.updatePlan(uidOf(getState), planId, { items: [...plan.items, planItemFromDrill(drill)] });
});

// A drill from the API -> the small copy that is stored inside a plan.
export function planItemFromDrill(drill) {
  return { drillId: drill.id, name: drill.name, sport: drill.sport, skill: drill.skill, metric: drill.metric, met: drill.met, target: { ...drill.target } };
}

const initialState = { items: [], loaded: false, error: "" };

const plansSlice = createSlice({
  name: "plans",
  initialState,
  reducers: {
    plansReceived(state, action) {
      state.items = action.payload;
      state.loaded = true;
      state.error = "";
    },
    plansFailed(state, action) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userDataCleared, () => initialState);
  },
});

export const { plansReceived, plansFailed } = plansSlice.actions;
export default plansSlice.reducer;

export const selectPlans = (state) => state.plans.items;
export const selectPlanById = (state, planId) => state.plans.items.find((plan) => plan.id === planId) ?? null;
