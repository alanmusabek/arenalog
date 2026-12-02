import { useSelector } from "react-redux";
import { selectProfile } from "../features/profile/profileSlice";
import { selectPlans } from "../features/plans/plansSlice";
import { selectSessions } from "../features/sessions/sessionsSlice";

// The logged-in user's data from the store, plus one loading flag and one error for all of it.
export function useUserData() {
  const user = useSelector((state) => state.auth.user);
  const profile = useSelector(selectProfile);
  const plans = useSelector(selectPlans);
  const sessions = useSelector(selectSessions);
  const allLoaded = useSelector((state) => state.profile.loaded && state.plans.loaded && state.sessions.loaded);
  const error = useSelector((state) => state.profile.error || state.plans.error || state.sessions.error);

  return { profile, plans, sessions, loading: Boolean(user) && !allLoaded, error };
}
