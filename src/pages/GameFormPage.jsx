import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useUserData } from "../hooks/useUserData";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useSessions } from "../hooks/useSessions";
import { hasErrors, validateGame } from "../logic/validation";
import FormField from "../components/FormField";

// Personal stats that are logged per sport.
const STATS = {
  Basketball: ["points", "rebounds", "assists", "steals"],
  Football: ["goals", "assists", "shots", "tackles"],
};
const GAME_MET = 8; // a full game is a high-intensity activity

function today() {
  return new Date().toISOString().slice(0, 10);
}

// Log a basketball or football game (creates a session of type "game").
export default function GameFormPage() {
  useDocumentTitle("Log a game");
  const { logGame } = useSessions();
  const { profile } = useUserData();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({ sport: "Basketball", opponent: "", date: today(), durationMin: "40", teamScore: "", opponentScore: "", rating: "4", notes: "" });
  const [stats, setStats] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: undefined });
  };

  async function submit(event) {
    event.preventDefault();
    const found = validateGame(values);
    setErrors(found);
    if (hasErrors(found)) return;

    const teamScore = Number(values.teamScore);
    const opponentScore = Number(values.opponentScore);
    const durationMin = Number(values.durationMin);
    const outcome = teamScore > opponentScore ? "Win" : teamScore < opponentScore ? "Loss" : "Draw";

    setBusy(true);
    try {
      const sessionId = await logGame({
        title: `${values.sport} vs ${values.opponent.trim()}`,
        date: new Date(`${values.date}T12:00:00`).toISOString(),
        durationMin,
        calories: Math.round(GAME_MET * (profile?.bodyweightKg ?? 75) * (durationMin / 60)),
        sports: [values.sport],
        rating: Number(values.rating),
        notes: values.notes.trim(),
        game: {
          sport: values.sport,
          opponent: values.opponent.trim(),
          outcome,
          teamScore,
          opponentScore,
          stats: Object.fromEntries(STATS[values.sport].map((name) => [name, Math.max(0, Number(stats[name]) || 0)])),
        },
      });
      notify(`Game saved — ${outcome}!`);
      navigate(`/history/${sessionId}`);
    } catch {
      notify("Could not save the game. Try again.", "error");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="page-header"><h1>Log a game</h1></div>
      <section className="card form-grid">
        <FormField as="select" label="Sport" name="sport" value={values.sport} onChange={(e) => { change(e); setStats({}); }} error={errors.sport}>
          <option>Basketball</option>
          <option>Football</option>
        </FormField>
        <FormField label="Opponent" name="opponent" value={values.opponent} onChange={change} error={errors.opponent} placeholder="e.g. Astana Lions" />
        <FormField label="Date" name="date" type="date" max={today()} value={values.date} onChange={change} error={errors.date} />
        <FormField label="Minutes played" name="durationMin" type="number" min={5} value={values.durationMin} onChange={change} error={errors.durationMin} />
        <FormField label="Your team's score" name="teamScore" type="number" min={0} value={values.teamScore} onChange={change} error={errors.teamScore} />
        <FormField label="Opponent's score" name="opponentScore" type="number" min={0} value={values.opponentScore} onChange={change} error={errors.opponentScore} />
      </section>

      <section className="card">
        <h2>Your stats</h2>
        <div className="form-grid four">
          {STATS[values.sport].map((name) => (
            <FormField key={name} label={name[0].toUpperCase() + name.slice(1)} type="number" min={0} value={stats[name] ?? ""} onChange={(e) => setStats({ ...stats, [name]: e.target.value })} />
          ))}
        </div>
      </section>

      <section className="card form-grid">
        <FormField as="select" label="How did it feel?" name="rating" value={values.rating} onChange={change}>
          <option value="5">🔥 Great</option>
          <option value="4">💪 Good</option>
          <option value="3">🙂 Okay</option>
          <option value="2">😮‍💨 Hard</option>
          <option value="1">🥵 Very hard</option>
        </FormField>
        <FormField as="textarea" rows={2} label="Notes (optional)" name="notes" value={values.notes} onChange={change} />
      </section>

      <div className="row end">
        <Link className="button" to="/history">Cancel</Link>
        <button className="button primary" disabled={busy}>{busy ? "Saving…" : "Save game"}</button>
      </div>
    </form>
  );
}
