import { Link, useLocation } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  const location = useLocation();
  return (
    <section className="state-box">
      <div className="big-code">404</div>
      <h1>Out of bounds!</h1>
      <p className="muted">There is no page at <code>{location.pathname}</code>.</p>
      <div className="row center">
        <Link className="button primary" to="/">Go home</Link>
        <Link className="button" to="/drills">Browse drills</Link>
      </div>
    </section>
  );
}
