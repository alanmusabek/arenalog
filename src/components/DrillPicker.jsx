import { useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import { useDrillList } from "../hooks/useDrills";
import { SPORTS } from "../services/drillOptions";
import SportBadge from "./SportBadge";
import Spinner from "./Spinner";

// Search the drills API and add drills to a plan (used in the plan form).
// The search here is local UI state — it does not need to be in the URL.
export default function DrillPicker({ selectedIds, onAdd }) {
  const [text, setText] = useState("");
  const [sport, setSport] = useState("");
  const search = useDebounce(text, 400);
  const { drills, loading, error, refetch } = useDrillList({ q: search, sport, limit: 6, sort: "popularity", order: "desc" });

  return (
    <div className="drill-picker">
      <div className="row">
        <input type="search" className="grow" placeholder="Search drills to add…" aria-label="Search drills to add" value={text} onChange={(e) => setText(e.target.value)} />
        <select aria-label="Sport" value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="">All sports</option>
          {SPORTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="field-error">{error.message} <button type="button" className="link-button" onClick={refetch}>Retry</button></p>}
      {loading && drills.length === 0 ? (
        <Spinner small label="Searching…" />
      ) : (
        <ul className="picker-list">
          {drills.map((drill) => (
            <li key={drill.id}>
              <SportBadge sport={drill.sport} />
              <span className="grow">{drill.name} <span className="muted small-text">· {drill.skill}</span></span>
              <button type="button" className="button small" disabled={selectedIds.includes(drill.id)} onClick={() => onAdd(drill)}>
                {selectedIds.includes(drill.id) ? "Added" : "+ Add"}
              </button>
            </li>
          ))}
          {!loading && drills.length === 0 && <li className="muted">No drills found.</li>}
        </ul>
      )}
    </div>
  );
}
