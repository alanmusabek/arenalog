import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { hasErrors, passwordChecks, validateSignup } from "../logic/validation";
import FormField from "../components/FormField";

export default function SignupPage() {
  useDocumentTitle("Sign up");
  const { user, signup, error, clearError } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";
  if (user && !busy) return <Navigate to={from} replace />;

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: undefined });
    clearError();
  }

  async function submit(event) {
    event.preventDefault();
    const found = validateSignup(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    const ok = await signup({ name: values.name.trim(), email: values.email.trim(), password: values.password });
    setBusy(false);
    if (ok) {
      notify("Account created. Let's build your first plan!");
      navigate(from, { replace: true });
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Create your account</h1>
        <p className="muted">Your plans, sessions and favorites are saved privately in your account.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <FormField label="Name" name="name" autoComplete="name" value={values.name} onChange={change} error={errors.name} />
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={change} error={errors.password} />
        <ul className="checklist" aria-label="Password rules">
          {passwordChecks(values.password).map((check) => (
            <li key={check.label} className={check.ok ? "ok" : ""}>{check.ok ? "✓" : "○"} {check.label}</li>
          ))}
        </ul>
        <FormField label="Repeat password" name="confirm" type="password" autoComplete="new-password" value={values.confirm} onChange={change} error={errors.confirm} />
        <button className="button primary wide" disabled={busy}>{busy ? "Creating account…" : "Sign up"}</button>
        <p className="muted center-text">Already have an account? <Link to="/login" state={location.state}>Log in</Link></p>
      </form>
    </div>
  );
}
