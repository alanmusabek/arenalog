// Number inputs for the target of one plan item. Which inputs depend on the drill's metric.
const FIELDS = {
  strength: [["sets", "Sets"], ["reps", "Reps"], ["weightKg", "Kg"]],
  accuracy: [["attempts", "Attempts"]],
  reps: [["sets", "Sets"], ["reps", "Reps"]],
  time: [["minutes", "Minutes"]],
};

export default function TargetFields({ item, onChange }) {
  return (
    <div className="target-fields">
      {FIELDS[item.metric].map(([key, label]) => (
        <label key={key} className="mini-field">
          <span>{label}</span>
          <input
            type="number"
            inputMode="numeric"
            min={key === "weightKg" ? 0 : 1}
            value={item.target[key]}
            onChange={(event) => onChange({ ...item.target, [key]: event.target.value === "" ? "" : Number(event.target.value) })}
          />
        </label>
      ))}
    </div>
  );
}
