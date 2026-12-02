import { DIFFICULTIES, EQUIPMENT, INTENSITIES, PAGE_SIZES, PLAYERS, SKILLS, ALL_SKILLS, SORT_OPTIONS, SPORTS } from "../services/drillOptions";
import FormField from "./FormField";

// Search box + 6 filters + sorting + page size for the drills catalog.
// It only renders; the values and the update function come from useDrillFilters().
export default function DrillFilters({ query, update, clear, searchText, setSearchText, activeFilterCount }) {
  const skills = query.sport ? SKILLS[query.sport] : ALL_SKILLS;

  const select = (name, label, options) => (
    <FormField as="select" label={label} value={query[name]} onChange={(event) => update({ [name]: event.target.value })}>
      <option value="">All</option>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </FormField>
  );

  return (
    <section className="filters card" aria-label="Search and filters">
      <FormField
        label="Search drills"
        type="search"
        placeholder="Try “squat”, “free throw” or “cones”"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <div className="filter-grid">
        {select("sport", "Sport", SPORTS)}
        {select("skill", "Skill", skills)}
        {select("equipment", "Equipment", EQUIPMENT)}
        {select("difficulty", "Difficulty", DIFFICULTIES)}
        {select("intensity", "Intensity", INTENSITIES)}
        {select("players", "Players", PLAYERS)}
        <FormField as="select" label="Sort by" value={query.sort} onChange={(event) => update({ sort: event.target.value })}>
          {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </FormField>
        <FormField as="select" label="Order" value={query.order} onChange={(event) => update({ order: event.target.value })}>
          <option value="asc">Ascending ↑</option>
          <option value="desc">Descending ↓</option>
        </FormField>
        <FormField as="select" label="Per page" value={query.limit} onChange={(event) => update({ limit: Number(event.target.value) })}>
          {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
        </FormField>
      </div>
      {(activeFilterCount > 0 || query.q) && (
        <button type="button" className="button small" onClick={clear}>
          Clear search and {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
        </button>
      )}
    </section>
  );
}
