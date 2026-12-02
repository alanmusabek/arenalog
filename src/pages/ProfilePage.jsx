import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useUserData } from "../hooks/useUserData";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useFavorites } from "../hooks/useFavorites";
import { useDrillsByIds } from "../hooks/useDrills";
import { useSessions } from "../hooks/useSessions";
import { saveProfile } from "../features/profile/profileSlice";
import { hasErrors, validateProfile } from "../logic/validation";
import { formatDate } from "../logic/format";
import { formatScore } from "../logic/training";
import FormField from "../components/FormField";
import SportBadge from "../components/SportBadge";
import SessionCard from "../components/SessionCard";
import Spinner from "../components/Spinner";

// PROFILE: account information, settings, favorites, records and recent activity.
export default function ProfilePage() {
  useDocumentTitle("Profile");
  const { user } = useAuth();
  const { profile, plans, sessions } = useUserData();

  return (
    <>
      <div className="page-header">
        <div className="row">
          <span className="avatar big" aria-hidden="true">{(profile?.name || user.email)[0].toUpperCase()}</span>
          <div>
            <h1>{profile?.name || user.displayName}</h1>
            <p className="muted">{user.email} · member since {formatDate(profile?.createdAt || user.createdAt)}</p>
          </div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="card stat-card"><span className="stat-value">{plans.length}</span><span className="stat-label">Plans</span></div>
        <div className="card stat-card"><span className="stat-value">{sessions.filter((s) => s.type === "training").length}</span><span className="stat-label">Trainings</span></div>
        <div className="card stat-card"><span className="stat-value">{sessions.filter((s) => s.type === "game").length}</span><span className="stat-label">Games</span></div>
        <div className="card stat-card"><span className="stat-value">{profile?.favorites?.length ?? 0}</span><span className="stat-label">Favorites</span></div>
      </div>

      <div className="details-grid">
        {profile && <ProfileForm key={profile.name + profile.bodyweightKg + profile.weeklyGoal} profile={profile} />}
        <FavoritesList />
        <RecordsList />
        <section className="card">
          <div className="row between">
            <h2>Recent activity</h2>
            <Link className="small-text" to="/history">All →</Link>
          </div>
          {sessions.length === 0 ? <p className="muted">No sessions yet.</p> : (
            <div className="stack">{sessions.slice(0, 3).map((s) => <SessionCard key={s.id} session={s} />)}</div>
          )}
        </section>
      </div>
    </>
  );
}

function ProfileForm({ profile }) {
  const dispatch = useDispatch();
  const { notify } = useToast();
  const [values, setValues] = useState({ name: profile.name, bodyweightKg: String(profile.bodyweightKg), weeklyGoal: String(profile.weeklyGoal) });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const change = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: undefined });
  };

  async function submit(event) {
    event.preventDefault();
    const found = validateProfile(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await dispatch(saveProfile({ name: values.name.trim(), bodyweightKg: Number(values.bodyweightKg), weeklyGoal: Number(values.weeklyGoal) })).unwrap();
      notify("Profile saved");
    } catch {
      notify("Could not save your profile.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h2>Settings</h2>
      <FormField label="Display name" name="name" value={values.name} onChange={change} error={errors.name} />
      <FormField label="Body weight (kg)" name="bodyweightKg" type="number" value={values.bodyweightKg} onChange={change} error={errors.bodyweightKg} hint="Used to estimate calories." />
      <FormField label="Weekly goal (sessions)" name="weeklyGoal" type="number" value={values.weeklyGoal} onChange={change} error={errors.weeklyGoal} />
      <button className="button primary" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
    </form>
  );
}

function FavoritesList() {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { drills, loading, error, refetch } = useDrillsByIds(favoriteIds);
  // Keep the order of the ids and hide drills that were just removed.
  const visible = drills.filter((drill) => favoriteIds.includes(drill.id));

  return (
    <section className="card">
      <h2>★ Favorite drills</h2>
      {favoriteIds.length === 0 ? (
        <p className="muted">No favorites yet. Tap ☆ on any <Link to="/drills">drill</Link>.</p>
      ) : error ? (
        <p className="field-error">{error.message} <button className="link-button" onClick={refetch}>Retry</button></p>
      ) : loading && visible.length === 0 ? (
        <Spinner small />
      ) : (
        <ul className="simple-list">
          {visible.map((drill) => (
            <li key={drill.id}>
              <SportBadge sport={drill.sport} />
              <Link to={`/drills/${drill.id}`} className="grow">{drill.name}</Link>
              <button className="button small ghost-danger" onClick={() => toggleFavorite(drill)} aria-label={`Remove ${drill.name} from favorites`}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RecordsList() {
  const { records } = useSessions();
  const list = Object.values(records).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="card">
      <h2>🏅 Personal records</h2>
      {list.length === 0 ? (
        <p className="muted">Finish a training session to set your first records.</p>
      ) : (
        <ul className="simple-list">
          {list.slice(0, 8).map((record) => (
            <li key={record.drillId}>
              <SportBadge sport={record.sport} />
              <Link to={`/drills/${record.drillId}`} className="grow">{record.name}</Link>
              <strong>{formatScore(record.metric, record.score)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
