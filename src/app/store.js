// THE REDUX STORE — all global state of the app in one place.
//
//   auth      who is logged in (from Firebase Auth)
//   profile   profile document + favorites (Firestore) and guest favorites (device)
//   plans     training plans (Firestore, live)
//   sessions  trainings and games (Firestore, live)
//   network   online / offline
//   toasts    feedback messages
//
// NOT in Redux: the drill catalog pages (server data, cached by useFetch + requestCache),
// search/filters (in the URL) and form values (local useState).
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import profileReducer from "../features/profile/profileSlice";
import plansReducer from "../features/plans/plansSlice";
import sessionsReducer from "../features/sessions/sessionsSlice";
import networkReducer from "../features/network/networkSlice";
import toastsReducer from "../features/toasts/toastsSlice";

// A function, so every test can create a fresh, empty store.
export function makeStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      profile: profileReducer,
      plans: plansReducer,
      sessions: sessionsReducer,
      network: networkReducer,
      toasts: toastsReducer,
    },
  });
}

export const store = makeStore();
