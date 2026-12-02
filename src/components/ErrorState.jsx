import { Link } from "react-router";

// Shows an error with a "Try again" button. Offline errors (status 0) get an offline hint.
export default function ErrorState({ error, onRetry, title = "Something went wrong" }) {
  const offline = error?.status === 0;
  return (
    <div className="state-box error-box" role="alert">
      <div className="state-icon" aria-hidden="true">{offline ? "📡" : "⚠️"}</div>
      <h2>{offline ? "You are offline" : title}</h2>
      <p>{error?.message || "Please try again."}</p>
      <div className="row center">
        {onRetry && <button className="button primary" onClick={onRetry}>Try again</button>}
        {offline && <Link className="button" to="/offline">What works offline?</Link>}
      </div>
    </div>
  );
}
