import { Suspense } from "react";
import { NavLink, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useUserData } from "../hooks/useUserData";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";

// Shared layout of the private area (Dashboard, Plans, History, Profile):
// a greeting and a tab bar. It waits until the user's Firestore data is loaded.
export default function AccountLayout() {
  const { user } = useAuth();
  const { loading, error } = useUserData();

  return (
    <div className="account">
      <div className="account-header">
        <p className="muted">Signed in as <strong>{user.displayName || user.email}</strong></p>
        <nav className="tabs" aria-label="My training">
          <NavLink to="/dashboard">📊 Dashboard</NavLink>
          <NavLink to="/plans">📋 Plans</NavLink>
          <NavLink to="/history">🗓️ History</NavLink>
          <NavLink to="/profile">👤 Profile</NavLink>
        </nav>
      </div>
      {error ? (
        <ErrorState error={{ message: error }} onRetry={() => window.location.reload()} />
      ) : loading ? (
        <Spinner label="Loading your training data…" />
      ) : (
        <Suspense fallback={<Spinner label="Loading page…" />}>
          <Outlet />
        </Suspense>
      )}
    </div>
  );
}
