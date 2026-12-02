import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toPlainUser, userChanged } from "../features/auth/authSlice";
import { mergeGuestFavorites, profileFailed, profileReceived } from "../features/profile/profileSlice";
import { plansFailed, plansReceived } from "../features/plans/plansSlice";
import { sessionsFailed, sessionsReceived } from "../features/sessions/sessionsSlice";
import { userDataCleared } from "../features/sharedActions";
import { watchUser } from "../services/authService";
import { createProfile, watchProfile } from "../services/profileService";
import { watchPlans } from "../services/plansService";
import { watchSessions } from "../services/sessionsService";

const LOAD_ERROR = "Could not load your data. Check your connection and try again.";

// Mounted ONCE (in App). Connects Firebase to the Redux store:
// 1. Firebase Auth -> auth slice (also restores the session after a refresh).
// 2. While someone is logged in: live Firestore listeners -> profile, plans, sessions slices.
// 3. After login: create a missing profile and move the guest's favorites into the account.
export function useFirebaseSync() {
  const dispatch = useDispatch();
  const uid = useSelector((state) => state.auth.user?.uid);
  const profileLoaded = useSelector((state) => state.profile.loaded);
  const profileMissing = useSelector((state) => state.profile.loaded && state.profile.profile === null);
  const user = useSelector((state) => state.auth.user);

  // 1. Auth
  useEffect(() => watchUser((firebaseUser) => dispatch(userChanged(toPlainUser(firebaseUser)))), [dispatch]);

  // 2. Firestore listeners (restarted when the user changes, stopped on logout)
  useEffect(() => {
    dispatch(userDataCleared());
    if (!uid) return;
    const stops = [
      watchProfile(uid, (profile) => dispatch(profileReceived(profile)), () => dispatch(profileFailed(LOAD_ERROR))),
      watchPlans(uid, (plans) => dispatch(plansReceived(plans)), () => dispatch(plansFailed(LOAD_ERROR))),
      watchSessions(uid, (sessions) => dispatch(sessionsReceived(sessions)), () => dispatch(sessionsFailed(LOAD_ERROR))),
    ];
    return () => stops.forEach((stop) => stop());
  }, [uid, dispatch]);

  // 3. After login
  useEffect(() => {
    if (!user || !profileLoaded) return;
    if (profileMissing) createProfile(user.uid, { name: user.displayName || "Athlete", email: user.email });
    else dispatch(mergeGuestFavorites());
  }, [user, profileLoaded, profileMissing, dispatch]);
}
