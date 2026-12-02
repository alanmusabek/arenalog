import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import Spinner from "./Spinner";

// Wraps the routes that need a logged-in user. Guests are sent to /login, and the page
// they wanted is remembered in `state.from`, so after login they come back to it.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
