import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { SPORT_ICONS, SPORTS } from "../services/drillOptions";

const SPORT_TEXT = {
  Gym: "Strength lifts, conditioning and core — log sets, reps and kilograms.",
  Basketball: "Shooting, handles, finishing and defense — track makes and attempts.",
  Football: "Finishing, passing, first touch and goalkeeping — measure every rep.",
};

export default function HomePage() {
  useDocumentTitle("Train smarter");
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Gym · Basketball · Football</p>
          <h1>One training log for every sport you play.</h1>
          <p className="lead">
            Pick drills from a library of 130, build your own training plans, run them as live
            sessions and watch your records, shooting percentage and weekly progress grow.
          </p>
          <div className="row">
            <Link className="button primary big" to={user ? "/dashboard" : "/signup"}>
              {user ? "Open my dashboard" : "Create a free account"}
            </Link>
            <Link className="button big" to="/drills">Browse drills</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span>🏋️</span><span>🏀</span><span>⚽</span>
        </div>
      </section>

      <section className="sport-grid">
        {SPORTS.map((sport) => (
          <Link key={sport} to={`/drills?sport=${sport}`} className={`card sport-card accent-${sport.toLowerCase()}`}>
            <span className="sport-card-icon" aria-hidden="true">{SPORT_ICONS[sport]}</span>
            <h2>{sport}</h2>
            <p className="muted">{SPORT_TEXT[sport]}</p>
            <span className="link-arrow">See {sport.toLowerCase()} drills →</span>
          </Link>
        ))}
      </section>

      <section className="steps">
        <h2>How it works</h2>
        <ol className="step-list">
          <li><strong>Find drills.</strong> Search and filter by sport, skill, equipment, difficulty, intensity and players.</li>
          <li><strong>Build a plan.</strong> Combine drills from any sport and set your targets.</li>
          <li><strong>Train.</strong> Start the plan, log what you really did — even offline.</li>
          <li><strong>Improve.</strong> New personal records are detected automatically and shown on your dashboard.</li>
        </ol>
      </section>
    </>
  );
}
