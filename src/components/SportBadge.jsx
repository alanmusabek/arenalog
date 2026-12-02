import { SPORT_ICONS } from "../services/drillOptions";

export default function SportBadge({ sport }) {
  return (
    <span className={`sport-badge sport-${sport.toLowerCase()}`}>
      <span aria-hidden="true">{SPORT_ICONS[sport]}</span> {sport}
    </span>
  );
}
