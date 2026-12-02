import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authErrorCleared, logIn, logOut, selectAuth, signUp } from "../features/auth/authSlice";

// Auth state from Redux + the auth actions. Each action returns true on success,
// false on error (the error message is then in `error`).
export function useAuth() {
  const dispatch = useDispatch();
  const { user, checking, busy, error } = useSelector(selectAuth);

  const signup = useCallback(async (values) => signUp.fulfilled.match(await dispatch(signUp(values))), [dispatch]);
  const login = useCallback(async (email, password) => logIn.fulfilled.match(await dispatch(logIn({ email, password }))), [dispatch]);
  const logout = useCallback(async () => logOut.fulfilled.match(await dispatch(logOut())), [dispatch]);
  const clearError = useCallback(() => dispatch(authErrorCleared()), [dispatch]);

  return { user, loading: checking, busy, error, signup, login, logout, clearError };
}
