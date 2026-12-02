import { formatScore, scoreOf } from "../logic/training";
import SportBadge from "./SportBadge";

// Inputs for one drill during a training session. What is shown depends on the metric.
function NumberInput({ label, value, onChange, min = 0 }) {
  return (
    <label className="mini-field">
      <span>{label}</span>
      <input type="number" inputMode="numeric" min={min} value={value} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
    </label>
  );
}

export default function ResultEditor({ result, index, error, record, actions }) {
  const { updateResult, updateSet, addSet, removeSet } = actions;
  const score = scoreOf(result);
  const isNewRecord = !result.skipped && score > 0 && (!record || score > record.score) && !(result.metric === "accuracy" && result.attempted < 10);

  return (
    <article className={`card result-card ${result.skipped ? "is-skipped" : ""} ${error ? "has-error" : ""}`}>
      <div className="row between">
        <div>
          <span className="muted small-text">#{index + 1}</span> <strong>{result.name}</strong>
          <div className="tags"><SportBadge sport={result.sport} /><span className="tag">{result.skill}</span></div>
        </div>
        <label className="checkbox">
          <input type="checkbox" checked={result.skipped} onChange={(e) => updateResult(index, { skipped: e.target.checked })} /> Skip
        </label>
      </div>

      {!result.skipped && (
        <>
          {(result.metric === "strength" || result.metric === "reps") && (
            <div className="sets">
              {result.sets.map((set, setIndex) => (
                <div className="set-row" key={setIndex}>
                  <span className="muted">Set {setIndex + 1}</span>
                  <NumberInput label="Reps" value={set.reps} onChange={(reps) => updateSet(index, setIndex, { reps })} />
                  {result.metric === "strength" && (
                    <NumberInput label="Kg" value={set.weightKg} onChange={(weightKg) => updateSet(index, setIndex, { weightKg })} />
                  )}
                </div>
              ))}
              <div className="row">
                <button type="button" className="button small" onClick={() => addSet(index)}>+ Set</button>
                <button type="button" className="button small" onClick={() => removeSet(index)} disabled={result.sets.length === 1}>− Set</button>
              </div>
            </div>
          )}
          {result.metric === "accuracy" && (
            <div className="row">
              <NumberInput label="Made" value={result.made} onChange={(made) => updateResult(index, { made })} />
              <NumberInput label="Attempted" value={result.attempted} min={1} onChange={(attempted) => updateResult(index, { attempted })} />
            </div>
          )}
          {result.metric === "time" && (
            <NumberInput label="Minutes" value={result.minutes} onChange={(minutes) => updateResult(index, { minutes })} />
          )}

          <p className="small-text">
            Result: <strong>{formatScore(result.metric, score)}</strong>
            {record ? <span className="muted"> · your record {formatScore(result.metric, record.score)}</span> : <span className="muted"> · no record yet</span>}
            {isNewRecord && <span className="tag tag-gold"> 🏅 New record!</span>}
          </p>
        </>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </article>
  );
}
