import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { hasErrors, validateLogin } from "../logic/validation";
import FormField from "../components/FormField";

export default function LoginPage() {
  useDocumentTitle("Log in");
  const { user, login, error, clearError } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // Where to go after login: the protected page the user wanted, or the dashboard.
  const from = location.state?.from?.pathname || "/dashboard";
  if (user && !busy) return <Navigate to={from} replace />;

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: undefined });
    clearError();
  }

  async function submit(event) {
    event.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    const ok = await login(values.email.trim(), values.password);
    setBusy(false);
    if (ok) {
      notify("Welcome back!");
      navigate(from, { replace: true });
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Log in</h1>
        <p className="muted">Welcome back — your plans and records are waiting.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} />
        <FormField label="Password" name="password" type="password" autoComplete="current-password" value={values.password} onChange={change} error={errors.password} />
        <button className="button primary wide" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <p className="muted center-text">No account yet? <Link to="/signup" state={location.state}>Sign up</Link></p>
      </form>
    </div>
  );
}
